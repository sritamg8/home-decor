<#
.SYNOPSIS
  Zero-install Windows PowerShell HTTP Server & REST API for Aangan Home (Rayagada).
  Shares the exact same /data/*.json store and routes as server.js.
#>
param(
  [int]$Port = 8080
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Web.Extensions

$RootDir = $PSScriptRoot
$DataDir = Join-Path $RootDir "data"
$UploadsDir = Join-Path $RootDir "images\uploads"

if (-not (Test-Path $DataDir)) { New-Item -ItemType Directory -Path $DataDir -Force | Out-Null }
if (-not (Test-Path $UploadsDir)) { New-Item -ItemType Directory -Path $UploadsDir -Force | Out-Null }

$JsonSerializer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$JsonSerializer.MaxJsonLength = 10485760

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".webp" = "image/webp"
  ".svg"  = "image/svg+xml"
  ".ico"  = "image/x-icon"
}

$PublicFiles = @("/index.html", "/style.css", "/script.js", "/admin.html", "/admin.css", "/admin.js")

function ConvertTo-PlainData {
  param($Value)
  if ($null -eq $Value) { return $null }
  if ($Value -is [System.Collections.IDictionary]) {
    $map = @{}
    foreach ($k in $Value.Keys) {
      $map[[string]$k] = ConvertTo-PlainData $Value[$k]
    }
    return $map
  }
  if (($Value -is [System.Collections.IEnumerable]) -and -not ($Value -is [string])) {
    $list = New-Object System.Collections.ArrayList
    foreach ($item in $Value) {
      [void]$list.Add((ConvertTo-PlainData $item))
    }
    return ,$list
  }
  return $Value
}

function Read-JsonFile {
  param([string]$Name)
  $filePath = Join-Path $DataDir "$Name.json"
  if ($Name -eq "enquiries" -and -not (Test-Path $filePath)) {
    [System.IO.File]::WriteAllText($filePath, "[]`n", [System.Text.UTF8Encoding]::new($false))
  }
  $raw = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
  $parsed = ConvertTo-PlainData ($JsonSerializer.DeserializeObject($raw))
  if ($parsed -is [System.Collections.ArrayList]) {
    return ,$parsed
  }
  return $parsed
}

function Write-JsonFile {
  param([string]$Name, $Data)
  $filePath = Join-Path $DataDir "$Name.json"
  $tmpPath = "$filePath.$PID.tmp"
  $jsonText = ConvertTo-Json -InputObject $Data -Depth 10
  [System.IO.File]::WriteAllText($tmpPath, $jsonText + "`n", [System.Text.UTF8Encoding]::new($false))
  Move-Item -Path $tmpPath -Destination $filePath -Force
}

function Get-SigningSecret {
  if ($env:SESSION_SECRET -and $env:SESSION_SECRET.Length -ge 16) {
    return $env:SESSION_SECRET
  }
  $secretFile = Join-Path $DataDir ".session-secret"
  if (Test-Path $secretFile) {
    $existing = ([System.IO.File]::ReadAllText($secretFile, [System.Text.Encoding]::UTF8)).Trim()
    if ($existing.Length -ge 32) { return $existing }
  }
  $bytes = New-Object byte[] 32
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  $hex = ($bytes | ForEach-Object { $_.ToString("x2") }) -join ""
  [System.IO.File]::WriteAllText($secretFile, $hex, [System.Text.UTF8Encoding]::new($false))
  return $hex
}

function ConvertTo-Base64Url {
  param([byte[]]$Bytes)
  return [Convert]::ToBase64String($Bytes).TrimEnd("=").Replace("+", "-").Replace("/", "_")
}

function ConvertFrom-Base64Url {
  param([string]$Text)
  $padded = $Text.Replace("-", "+").Replace("_", "/")
  switch ($padded.Length % 4) {
    2 { $padded += "==" }
    3 { $padded += "=" }
  }
  return [Convert]::FromBase64String($padded)
}

function New-AdminToken {
  $secret = Get-SigningSecret
  $expMs = [DateTimeOffset]::UtcNow.AddHours(24).ToUnixTimeMilliseconds()
  $nonceBytes = New-Object byte[] 8
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($nonceBytes)
  $nonce = ($nonceBytes | ForEach-Object { $_.ToString("x2") }) -join ""
  $payloadJson = ConvertTo-Json -InputObject @{ role = "admin"; exp = $expMs; nonce = $nonce } -Compress -Depth 5
  $payloadB64 = ConvertTo-Base64Url ([System.Text.Encoding]::UTF8.GetBytes($payloadJson))
  $hmac = [System.Security.Cryptography.HMACSHA256]::new([System.Text.Encoding]::UTF8.GetBytes($secret))
  $sigB64 = ConvertTo-Base64Url ($hmac.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($payloadB64)))
  return "$payloadB64.$sigB64"
}

function Test-SafeEquals {
  param([string]$A, [string]$B)
  if ($null -eq $A -or $null -eq $B) { return $false }
  if ($A.Length -ne $B.Length) { return $false }
  $diff = 0
  for ($i = 0; $i -lt $A.Length; $i++) {
    $diff = $diff -bor ([int][char]$A[$i] -bxor [int][char]$B[$i])
  }
  return ($diff -eq 0)
}

function Test-AdminAuthorized {
  param($Request, $Config)
  $auth = $Request.Headers["Authorization"]
  if ($auth -and $auth.StartsWith("Bearer ")) {
    $token = $auth.Substring(7).Trim()
    $parts = $token.Split(".")
    if ($parts.Length -ne 2) { return $false }
    $secret = Get-SigningSecret
    $hmac = [System.Security.Cryptography.HMACSHA256]::new([System.Text.Encoding]::UTF8.GetBytes($secret))
    $expectedSig = ConvertTo-Base64Url ($hmac.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($parts[0])))
    if (-not (Test-SafeEquals $parts[1] $expectedSig)) { return $false }
    try {
      $payloadBytes = ConvertFrom-Base64Url $parts[0]
      $payload = $JsonSerializer.DeserializeObject([System.Text.Encoding]::UTF8.GetString($payloadBytes))
      $nowMs = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
      return ($payload["role"] -eq "admin" -and [double]$payload["exp"] -gt $nowMs)
    } catch {
      return $false
    }
  }
  $pinHeader = $Request.Headers["X-Admin-Pin"]
  if ($pinHeader) {
    $expectedPin = if ($env:ADMIN_PIN) { $env:ADMIN_PIN } elseif ($Config["adminPin"]) { $Config["adminPin"] } else { "rayagada2026" }
    return (Test-SafeEquals $pinHeader.Trim() $expectedPin.Trim())
  }
  return $false
}

function Clean-Text {
  param([object]$Value, [int]$MaxLen = 300)
  $text = ([string]$Value -replace "\s+", " ").Trim()
  if ($text.Length -gt $MaxLen) { return $text.Substring(0, $MaxLen) }
  return $text
}

function Get-Slug {
  param([string]$Value)
  $s = $Value.ToLowerInvariant().Trim() -replace "[^a-z0-9]+", "-"
  $s = $s.Trim("-")
  if ($s.Length -gt 48) { $s = $s.Substring(0, 48) }
  return $s
}

function Send-Json {
  param($Response, [int]$StatusCode, $Payload)
  $body = ConvertTo-Json -InputObject $Payload -Compress -Depth 10
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($body)
  $Response.StatusCode = $StatusCode
  $Response.ContentType = "application/json; charset=utf-8"
  $Response.Headers["Cache-Control"] = "no-store"
  $Response.ContentLength64 = $bytes.Length
  $Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $Response.Close()
}

function Read-RequestJson {
  param($Request)
  if (-not $Request.HasEntityBody) { return @{} }
  if ($Request.ContentLength64 -gt 4718592) {
    throw [System.ArgumentException]::new("Request payload is too large.")
  }
  $reader = New-Object System.IO.StreamReader($Request.InputStream, [System.Text.Encoding]::UTF8)
  $raw = $reader.ReadToEnd().Trim()
  $reader.Close()
  if ([string]::IsNullOrWhiteSpace($raw)) { return @{} }
  return $JsonSerializer.DeserializeObject($raw)
}

function Get-PublicConfig {
  param($Cfg)
  $copy = @{}
  foreach ($key in $Cfg.Keys) {
    if ($key -ne "adminPin") { $copy[$key] = $Cfg[$key] }
  }
  return $copy
}

function Save-UploadedImage {
  param([string]$DataUrl, [string]$BaseName)
  if ($DataUrl -notmatch "^data:image/(png|jpe?g|webp);base64,([A-Za-z0-9+/=]+)$") {
    throw [System.ArgumentException]::new("Image upload must be a valid PNG, JPG, or WebP file.")
  }
  $ext = if ($Matches[1].ToLower() -eq "jpeg") { "jpg" } else { $Matches[1].ToLower() }
  $bytes = [Convert]::FromBase64String($Matches[2])
  if ($bytes.Length -eq 0 -or $bytes.Length -gt 3145728) {
    throw [System.ArgumentException]::new("Uploaded image must be smaller than 3 MB.")
  }
  $slug = Get-Slug $BaseName
  if (-not $slug) { $slug = "product" }
  $randBytes = New-Object byte[] 3
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($randBytes)
  $hex = ($randBytes | ForEach-Object { $_.ToString("x2") }) -join ""
  $filename = "$slug-$hex.$ext"
  [System.IO.File]::WriteAllBytes((Join-Path $UploadsDir $filename), $bytes)
  return "/images/uploads/$filename"
}

function Serve-StaticFile {
  param([string]$ReqPath, $Response)
  $cleanPath = if ($ReqPath -eq "/") { "/index.html" } else { $ReqPath }
  $isPublic = $PublicFiles -contains $cleanPath
  $isImage = $cleanPath.StartsWith("/images/")
  if (-not $isPublic -and -not $isImage) {
    Send-Json $Response 404 @{ error = "Not found" }
    return
  }
  $rel = [Uri]::UnescapeDataString($cleanPath.Substring(1)).Replace("/", "\")
  $fullPath = [System.IO.Path]::GetFullPath((Join-Path $RootDir $rel))
  $baseFull = [System.IO.Path]::GetFullPath($RootDir)
  if (-not $fullPath.StartsWith($baseFull + "\")) {
    Send-Json $Response 403 @{ error = "Forbidden" }
    return
  }
  if (-not (Test-Path $fullPath -PathType Leaf)) {
    Send-Json $Response 404 @{ error = "File not found" }
    return
  }
  $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
  $contentType = if ($MimeTypes.ContainsKey($ext)) { $MimeTypes[$ext] } else { "application/octet-stream" }
  $bytes = [System.IO.File]::ReadAllBytes($fullPath)
  $Response.StatusCode = 200
  $Response.ContentType = $contentType
  $Response.Headers["X-Content-Type-Options"] = "nosniff"
  $Response.Headers["Cache-Control"] = if ($isImage) { "public, max-age=86400" } else { "no-cache" }
  $Response.ContentLength64 = $bytes.Length
  $Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $Response.Close()
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Prefixes.Add("http://127.0.0.1:$Port/")
$Listener.Start()

Write-Host "Aangan Home local server running at http://localhost:$Port/"
Write-Host "Admin Studio available at  http://localhost:$Port/admin.html"

try {
  while ($Listener.IsListening) {
    $ctx = $Listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    $pathname = $req.Url.AbsolutePath
    $method = $req.HttpMethod

    try {
      if (-not $pathname.StartsWith("/api/")) {
        if ($method -ne "GET" -and $method -ne "HEAD") {
          Send-Json $res 405 @{ error = "Method not allowed" }
          continue
        }
        Serve-StaticFile $pathname $res
        continue
      }

      if ($method -eq "GET" -and $pathname -eq "/api/health") {
        Send-Json $res 200 @{
          ok        = $true
          service   = "aangan-home-backend-ps"
          timestamp = [DateTime]::UtcNow.ToString("o")
        }
        continue
      }

      if ($method -eq "GET" -and $pathname -eq "/api/storefront") {
        $cfg = Read-JsonFile "config"
        $cats = Read-JsonFile "categories"
        $prods = Read-JsonFile "products"
        $allRevs = Read-JsonFile "reviews"
        $revs = New-Object System.Collections.ArrayList
        foreach ($r in $allRevs) {
          if ($r["status"] -eq "approved") { [void]$revs.Add($r) }
        }
        Send-Json $res 200 @{
          config     = Get-PublicConfig $cfg
          categories = $cats
          products   = $prods
          reviews    = $revs
        }
        continue
      }

      if ($method -eq "GET" -and $pathname -eq "/api/products") {
        $cat = [string]$req.QueryString["category"]
        $q = ([string]$req.QueryString["q"]).Trim().ToLowerInvariant()
        $all = Read-JsonFile "products"
        $filtered = New-Object System.Collections.ArrayList
        foreach ($p in $all) {
          if ($cat -and $cat -ne "All" -and $p["category"] -ne $cat) { continue }
          if ($q) {
            $hay = "$($p['name']) $($p['category']) $($p['description']) $($p['price'])".ToLowerInvariant()
            if (-not $hay.Contains($q)) { continue }
          }
          [void]$filtered.Add($p)
        }
        Send-Json $res 200 @{ products = $filtered }
        continue
      }

      if ($method -eq "POST" -and $pathname -eq "/api/enquiries") {
        $body = Read-RequestJson $req
        $name = Clean-Text $body["name"] 80
        $phone = Clean-Text $body["phone"] 24
        $area = Clean-Text $body["area"] 80
        if (-not $area) { $area = "Rayagada" }
        $interest = Clean-Text $body["interest"] 100
        if (-not $interest) { $interest = "New Home Styling" }
        $productName = Clean-Text $body["productName"] 120
        $message = Clean-Text $body["message"] 600

        if ($name.Length -lt 2) { throw [System.ArgumentException]::new("Please enter your name (at least 2 characters).") }
        $digits = $phone -replace "\D", ""
        if ($digits.Length -lt 10 -or $digits.Length -gt 13) { throw [System.ArgumentException]::new("Please enter a valid 10-digit mobile or WhatsApp number.") }
        if ($message.Length -lt 5) { throw [System.ArgumentException]::new("Please share a short note about your space or enquiry.") }

        $randBytes = New-Object byte[] 3
        [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($randBytes)
        $hex = (($randBytes | ForEach-Object { $_.ToString("X2") }) -join "")
        $record = @{
          id          = "ENQ-$hex"
          name        = $name
          phone       = $phone
          area        = $area
          interest    = $interest
          productName = $productName
          message     = $message
          status      = "new"
          createdAt   = [DateTime]::UtcNow.ToString("o")
        }
        $list = Read-JsonFile "enquiries"
        $list.Insert(0, $record)
        Write-JsonFile "enquiries" $list
        Send-Json $res 201 @{ enquiry = $record }
        continue
      }

      if ($method -eq "POST" -and $pathname -eq "/api/reviews") {
        $body = Read-RequestJson $req
        $author = Clean-Text $body["author"] 80
        $location = Clean-Text $body["location"] 80
        if (-not $location) { $location = "Rayagada, Odisha" }
        $quote = Clean-Text $body["quote"] 500
        $rating = [int]$body["rating"]

        if ($author.Length -lt 2) { throw [System.ArgumentException]::new("Please enter your name.") }
        if ($rating -lt 1 -or $rating -gt 5) { throw [System.ArgumentException]::new("Rating must be between 1 and 5 stars.") }
        if ($quote.Length -lt 10) { throw [System.ArgumentException]::new("Please write a short review (at least 10 characters).") }

        $randBytes = New-Object byte[] 4
        [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($randBytes)
        $hex = ($randBytes | ForEach-Object { $_.ToString("x2") }) -join ""
        $record = @{
          id        = "rev-$hex"
          author    = $author
          location  = $location
          rating    = $rating
          quote     = $quote
          status    = "pending"
          createdAt = [DateTime]::UtcNow.ToString("o")
        }
        $list = Read-JsonFile "reviews"
        $list.Insert(0, $record)
        Write-JsonFile "reviews" $list
        Send-Json $res 201 @{ review = $record; message = "Thank you! Your review has been submitted for approval." }
        continue
      }

      if ($method -eq "POST" -and $pathname -eq "/api/admin/login") {
        $body = Read-RequestJson $req
        $cfg = Read-JsonFile "config"
        $expectedPin = if ($env:ADMIN_PIN) { $env:ADMIN_PIN } elseif ($cfg["adminPin"]) { $cfg["adminPin"] } else { "rayagada2026" }
        if (-not (Test-SafeEquals ([string]$body["pin"]).Trim() $expectedPin.Trim())) {
          Send-Json $res 401 @{ error = "Incorrect admin PIN." }
          continue
        }
        Send-Json $res 200 @{ token = New-AdminToken }
        continue
      }

      # Protected Admin Routes
      $cfg = Read-JsonFile "config"
      if (-not (Test-AdminAuthorized $req $cfg)) {
        Send-Json $res 401 @{ error = "Admin authentication required." }
        continue
      }

      if ($method -eq "GET" -and $pathname -eq "/api/admin/overview") {
        $cats = Read-JsonFile "categories"
        $prods = Read-JsonFile "products"
        $enqs = Read-JsonFile "enquiries"
        $revs = Read-JsonFile "reviews"
        Send-Json $res 200 @{
          config     = Get-PublicConfig $cfg
          categories = $cats
          products   = $prods
          enquiries  = $enqs
          reviews    = $revs
        }
        continue
      }

      if ($method -eq "POST" -and $pathname -eq "/api/products") {
        $body = Read-RequestJson $req
        $catItems = Read-JsonFile "categories"
        $cats = @($catItems | ForEach-Object { $_["name"] })
        $name = Clean-Text $body["name"] 100
        $category = Clean-Text $body["category"] 60
        $price = [int][Math]::Round([double]$body["price"])
        $desc = Clean-Text $body["description"] 320
        $alt = Clean-Text $body["alt"] 180
        if (-not $alt) { $alt = "$name home decor piece" }

        if ($name.Length -lt 2) { throw [System.ArgumentException]::new("Product name must be at least 2 characters.") }
        if ($cats -notcontains $category) { throw [System.ArgumentException]::new("Please choose a valid store category.") }
        if ($price -lt 1 -or $price -gt 500000) { throw [System.ArgumentException]::new("Price must be between 1 and 500000.") }
        if ($desc.Length -lt 8) { throw [System.ArgumentException]::new("Please enter a concise product description.") }

        $image = if ($body["imageData"]) {
          Save-UploadedImage ([string]$body["imageData"]) $name
        } else {
          Clean-Text $body["image"] 500
        }
        if (-not $image) { throw [System.ArgumentException]::new("Please provide an image URL or upload an image file.") }

        $products = Read-JsonFile "products"
        $id = Get-Slug $name
        if (-not $id) { $id = "decor-item" }
        if (@($products | Where-Object { $_["id"] -eq $id }).Count -gt 0) {
          $id = "$id-$(Get-Random -Minimum 100 -Maximum 999)"
        }

        $created = @{
          id          = $id
          name        = $name
          category    = $category
          price       = $price
          description = $desc
          image       = $image
          alt         = $alt
        }
        $products.Insert(0, $created)
        Write-JsonFile "products" $products
        Send-Json $res 201 @{ product = $created }
        continue
      }

      if ($pathname -match "^/api/products/([^/]+)$") {
        $pidTarget = [Uri]::UnescapeDataString($Matches[1])
        $products = Read-JsonFile "products"
        $idx = -1
        for ($i = 0; $i -lt $products.Count; $i++) {
          if ($products[$i]["id"] -eq $pidTarget) { $idx = $i; break }
        }
        if ($idx -eq -1) {
          Send-Json $res 404 @{ error = "Product not found." }
          continue
        }

        if ($method -eq "PUT") {
          $body = Read-RequestJson $req
          $existing = $products[$idx]
          $name = if ($body.ContainsKey("name")) { Clean-Text $body["name"] 100 } else { $existing["name"] }
          $category = if ($body.ContainsKey("category")) { Clean-Text $body["category"] 60 } else { $existing["category"] }
          $price = if ($body.ContainsKey("price")) { [int][Math]::Round([double]$body["price"]) } else { [int]$existing["price"] }
          $desc = if ($body.ContainsKey("description")) { Clean-Text $body["description"] 320 } else { $existing["description"] }
          $alt = if ($body.ContainsKey("alt") -and $body["alt"]) { Clean-Text $body["alt"] 180 } else { $existing["alt"] }
          $image = if ($body["imageData"]) {
            Save-UploadedImage ([string]$body["imageData"]) $name
          } elseif ($body.ContainsKey("image") -and $body["image"]) {
            Clean-Text $body["image"] 500
          } else {
            $existing["image"]
          }

          $updated = @{
            id          = $existing["id"]
            name        = $name
            category    = $category
            price       = $price
            description = $desc
            image       = $image
            alt         = $alt
          }
          $products[$idx] = $updated
          Write-JsonFile "products" $products
          Send-Json $res 200 @{ product = $updated }
          continue
        }

        if ($method -eq "DELETE") {
          $target = $products[$idx]
          $products.RemoveAt($idx)
          Write-JsonFile "products" $products
          if ($target["image"] -and ([string]$target["image"]).StartsWith("/images/uploads/")) {
            $imgPath = Join-Path $RootDir (([string]$target["image"]).Substring(1).Replace("/", "\"))
            if (Test-Path $imgPath) { Remove-Item $imgPath -Force }
          }
          Send-Json $res 200 @{ deleted = $true; id = $pidTarget }
          continue
        }
      }

      if ($pathname -match "^/api/enquiries/([^/]+)$") {
        $eid = [Uri]::UnescapeDataString($Matches[1])
        $list = Read-JsonFile "enquiries"
        $idx = -1
        for ($i = 0; $i -lt $list.Count; $i++) {
          if ($list[$i]["id"] -eq $eid) { $idx = $i; break }
        }
        if ($idx -eq -1) {
          Send-Json $res 404 @{ error = "Enquiry not found." }
          continue
        }
        if ($method -eq "PATCH") {
          $body = Read-RequestJson $req
          $status = [string]$body["status"]
          if (@("new", "contacted", "completed") -notcontains $status) {
            throw [System.ArgumentException]::new("Invalid enquiry status.")
          }
          $list[$idx]["status"] = $status
          $list[$idx]["updatedAt"] = [DateTime]::UtcNow.ToString("o")
          Write-JsonFile "enquiries" $list
          Send-Json $res 200 @{ enquiry = $list[$idx] }
          continue
        }
        if ($method -eq "DELETE") {
          $list.RemoveAt($idx)
          Write-JsonFile "enquiries" $list
          Send-Json $res 200 @{ deleted = $true; id = $eid }
          continue
        }
      }

      if ($pathname -match "^/api/reviews/([^/]+)$") {
        $rid = [Uri]::UnescapeDataString($Matches[1])
        $list = Read-JsonFile "reviews"
        $idx = -1
        for ($i = 0; $i -lt $list.Count; $i++) {
          if ($list[$i]["id"] -eq $rid) { $idx = $i; break }
        }
        if ($idx -eq -1) {
          Send-Json $res 404 @{ error = "Review not found." }
          continue
        }
        if ($method -eq "PATCH") {
          $body = Read-RequestJson $req
          $status = [string]$body["status"]
          if (@("approved", "pending", "hidden") -notcontains $status) {
            throw [System.ArgumentException]::new("Invalid review status.")
          }
          $list[$idx]["status"] = $status
          $list[$idx]["updatedAt"] = [DateTime]::UtcNow.ToString("o")
          Write-JsonFile "reviews" $list
          Send-Json $res 200 @{ review = $list[$idx] }
          continue
        }
        if ($method -eq "DELETE") {
          $list.RemoveAt($idx)
          Write-JsonFile "reviews" $list
          Send-Json $res 200 @{ deleted = $true; id = $rid }
          continue
        }
      }

      if ($method -eq "PUT" -and $pathname -eq "/api/config") {
        $body = Read-RequestJson $req
        $updated = @{}
        foreach ($k in $cfg.Keys) { $updated[$k] = $cfg[$k] }
        if ($body["name"]) { $updated["name"] = Clean-Text $body["name"] 80 }
        if ($body["tagline"]) { $updated["tagline"] = Clean-Text $body["tagline"] 140 }
        if ($body["phoneDisplay"]) {
          $updated["phoneDisplay"] = Clean-Text $body["phoneDisplay"] 30
          $digits = $updated["phoneDisplay"] -replace "\D", ""
          if ($digits) { $updated["phoneHref"] = "tel:+$digits" }
        }
        if ($body["whatsappNumber"]) { $updated["whatsappNumber"] = ([string]$body["whatsappNumber"]) -replace "\D", "" }
        if ($body["address"]) { $updated["address"] = Clean-Text $body["address"] 200 }
        if ($body["hoursWeekday"]) { $updated["hoursWeekday"] = Clean-Text $body["hoursWeekday"] 80 }
        if ($body["adminPin"]) {
          $newPin = Clean-Text $body["adminPin"] 40
          if ($newPin.Length -lt 4) { throw [System.ArgumentException]::new("Admin PIN must be at least 4 characters.") }
          $updated["adminPin"] = $newPin
        }
        Write-JsonFile "config" $updated
        Send-Json $res 200 @{ config = Get-PublicConfig $updated }
        continue
      }

      Send-Json $res 404 @{ error = "API endpoint not found." }
    } catch [System.ArgumentException] {
      Send-Json $res 400 @{ error = $_.Exception.Message }
    } catch {
      Send-Json $res 500 @{ error = "Internal server error: $($_.Exception.Message)" }
    }
  }
} finally {
  if ($Listener.IsListening) { $Listener.Stop() }
  $Listener.Close()
}
