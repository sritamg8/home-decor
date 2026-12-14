"use strict";

const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { Store, ValidationError, NotFoundError } = require("./backend/store");
const { verifyAdminPin, createAdminToken, isAuthorizedRequest } = require("./backend/auth");

const MAX_BODY_BYTES = 4.5 * 1024 * 1024; // Supports JSON + up to 3 MB base64 image upload

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const PUBLIC_FILES = new Set([
  "/index.html",
  "/style.css",
  "/script.js",
  "/admin.html",
  "/admin.css",
  "/admin.js",
]);

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        const err = new ValidationError("Request payload is too large.");
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new ValidationError("Invalid JSON request body."));
      }
    });

    req.on("error", (err) => reject(err));
  });
}

function serveStaticAsset(reqPath, rootDir, res) {
  const cleanPath = reqPath === "/" ? "/index.html" : reqPath;

  const isWhitelistedFile = PUBLIC_FILES.has(cleanPath);
  const isImageAsset = cleanPath.startsWith("/images/");
  if (!isWhitelistedFile && !isImageAsset) {
    sendJson(res, 404, { error: "Not found" });
    return;
  }

  const relativePath = decodeURIComponent(cleanPath.slice(1));
  const absolutePath = path.resolve(rootDir, relativePath);
  const allowedBase = path.resolve(rootDir);

  if (!absolutePath.startsWith(allowedBase + path.sep)) {
    sendJson(res, 403, { error: "Forbidden" });
    return;
  }

  if (!fs.existsSync(absolutePath) || fs.statSync(absolutePath).isDirectory()) {
    sendJson(res, 404, { error: "File not found" });
    return;
  }

  const ext = path.extname(absolutePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  const cacheHeader = isImageAsset ? "public, max-age=86400" : "no-cache";

  res.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": cacheHeader,
    "X-Content-Type-Options": "nosniff",
  });
  fs.createReadStream(absolutePath).pipe(res);
}

/**
 * Creates the HTTP server instance with an isolated rootDir (useful for testing).
 */
function createAppServer(rootDir = __dirname) {
  const store = new Store(rootDir);

  const server = http.createServer(async (req, res) => {
    const requestUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = requestUrl.pathname;
    const method = req.method || "GET";

    try {
      if (!pathname.startsWith("/api/")) {
        if (method !== "GET" && method !== "HEAD") {
          sendJson(res, 405, { error: "Method not allowed" });
          return;
        }
        serveStaticAsset(pathname, rootDir, res);
        return;
      }

      /* --------------------------------------------------------------------
         Public API Routes
         -------------------------------------------------------------------- */
      if (method === "GET" && pathname === "/api/health") {
        sendJson(res, 200, {
          ok: true,
          service: "aangan-home-backend",
          timestamp: new Date().toISOString(),
        });
        return;
      }

      if (method === "GET" && pathname === "/api/storefront") {
        sendJson(res, 200, store.getStorefrontPayload());
        return;
      }

      if (method === "GET" && pathname === "/api/products") {
        const category = requestUrl.searchParams.get("category") || "All";
        const q = requestUrl.searchParams.get("q") || "";
        sendJson(res, 200, {
          products: store.listProducts({ category, q }),
        });
        return;
      }

      if (method === "POST" && pathname === "/api/enquiries") {
        const body = await readJsonBody(req);
        const enquiry = store.createEnquiry(body);
        sendJson(res, 201, { enquiry });
        return;
      }

      if (method === "POST" && pathname === "/api/reviews") {
        const body = await readJsonBody(req);
        const review = store.createReview(body);
        sendJson(res, 201, {
          review,
          message: "Thank you! Your review has been submitted for approval.",
        });
        return;
      }

      if (method === "POST" && pathname === "/api/admin/login") {
        const body = await readJsonBody(req);
        const cfg = store.getFullConfig();
        if (!verifyAdminPin(body?.pin, cfg.adminPin)) {
          sendJson(res, 401, { error: "Incorrect admin PIN." });
          return;
        }
        const token = createAdminToken(store.dataDir);
        sendJson(res, 200, { token });
        return;
      }

      /* --------------------------------------------------------------------
         Protected Shop-Owner Admin Routes
         -------------------------------------------------------------------- */
      const cfg = store.getFullConfig();
      if (!isAuthorizedRequest(req, store.dataDir, cfg.adminPin)) {
        sendJson(res, 401, { error: "Admin authentication required." });
        return;
      }

      if (method === "GET" && pathname === "/api/admin/overview") {
        sendJson(res, 200, store.getAdminOverview());
        return;
      }

      if (method === "POST" && pathname === "/api/products") {
        const body = await readJsonBody(req);
        const product = store.createProduct(body);
        sendJson(res, 201, { product });
        return;
      }

      const productMatch = pathname.match(/^\/api\/products\/([^/]+)$/);
      if (productMatch) {
        const productId = decodeURIComponent(productMatch[1]);
        if (method === "PUT") {
          const body = await readJsonBody(req);
          const product = store.updateProduct(productId, body);
          sendJson(res, 200, { product });
          return;
        }
        if (method === "DELETE") {
          const result = store.deleteProduct(productId);
          sendJson(res, 200, result);
          return;
        }
      }

      const enquiryMatch = pathname.match(/^\/api\/enquiries\/([^/]+)$/);
      if (enquiryMatch) {
        const enquiryId = decodeURIComponent(enquiryMatch[1]);
        if (method === "PATCH") {
          const body = await readJsonBody(req);
          const enquiry = store.updateEnquiryStatus(enquiryId, body?.status);
          sendJson(res, 200, { enquiry });
          return;
        }
        if (method === "DELETE") {
          const result = store.deleteEnquiry(enquiryId);
          sendJson(res, 200, result);
          return;
        }
      }

      const reviewMatch = pathname.match(/^\/api\/reviews\/([^/]+)$/);
      if (reviewMatch) {
        const reviewId = decodeURIComponent(reviewMatch[1]);
        if (method === "PATCH") {
          const body = await readJsonBody(req);
          const review = store.updateReviewStatus(reviewId, body?.status);
          sendJson(res, 200, { review });
          return;
        }
        if (method === "DELETE") {
          const result = store.deleteReview(reviewId);
          sendJson(res, 200, result);
          return;
        }
      }

      if (method === "PUT" && pathname === "/api/config") {
        const body = await readJsonBody(req);
        const updatedConfig = store.updateConfig(body);
        sendJson(res, 200, { config: updatedConfig });
        return;
      }

      sendJson(res, 404, { error: "API endpoint not found." });
    } catch (err) {
      if (err instanceof ValidationError || err instanceof NotFoundError || err.statusCode) {
        sendJson(res, err.statusCode || 400, { error: err.message });
        return;
      }
      console.error("Unhandled server error:", err);
      sendJson(res, 500, { error: "Internal server error." });
    }
  });

  return { server, store };
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 8080;
  const host = process.env.HOST || "0.0.0.0";
  const { server } = createAppServer(__dirname);

  server.listen(port, host, () => {
    const displayHost = host === "0.0.0.0" ? "localhost" : host;
    console.log(`Aangan Home server running at http://${displayHost}:${port}`);
    console.log(`Admin Studio available at  http://${displayHost}:${port}/admin.html`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = { createAppServer };
