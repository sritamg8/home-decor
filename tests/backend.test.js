"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { createAppServer } = require("../server");

function makeTempProject() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "aangan-test-"));
  for (const file of ["index.html", "style.css", "script.js", "admin.html", "admin.css", "admin.js"]) {
    fs.copyFileSync(path.join(__dirname, "..", file), path.join(tmpDir, file));
  }
  return tmpDir;
}

function requestJson(baseUrl, method, reqPath, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(reqPath, baseUrl);
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      url,
      {
        method,
        headers: {
          ...(payload ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const raw = Buffer.concat(chunks).toString("utf8");
          let json = null;
          try {
            json = JSON.parse(raw);
          } catch {
            json = raw;
          }
          resolve({ status: res.statusCode, body: json });
        });
      }
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test("Backend API end-to-end flow", async (t) => {
  const tmpDir = makeTempProject();
  const { server } = createAppServer(tmpDir);

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  t.after(() => {
    server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  await t.test("storefront seeds defaults and omits adminPin", async () => {
    const res = await requestJson(baseUrl, "GET", "/api/storefront");
    assert.equal(res.status, 200);
    assert.equal(res.body.categories.length, 8);
    assert.equal(res.body.products.length, 16);
    assert.equal(res.body.reviews.length, 3);
    assert.equal(res.body.config.adminPin, undefined);
  });

  await t.test("blocks private files while serving public html", async () => {
    const publicRes = await requestJson(baseUrl, "GET", "/index.html");
    assert.equal(publicRes.status, 200);
    const privateRes = await requestJson(baseUrl, "GET", "/data/config.json");
    assert.equal(privateRes.status, 404);
  });

  await t.test("validates and stores customer enquiries", async () => {
    const bad = await requestJson(baseUrl, "POST", "/api/enquiries", {
      name: "Ravi",
      phone: "123",
      message: "Hello",
    });
    assert.equal(bad.status, 400);

    const ok = await requestJson(baseUrl, "POST", "/api/enquiries", {
      name: "Ananya",
      phone: "9437011223",
      area: "Sai Priya Nagar",
      interest: "New Home Styling Plan",
      message: "Need mirror and brass lamp pairing for living room.",
    });
    assert.equal(ok.status, 201);
    assert.equal(ok.body.enquiry.status, "new");
    assert.match(ok.body.enquiry.id, /^ENQ-/);
  });

  await t.test("admin auth guards protected routes and supports product CRUD & review approval", async () => {
    const unauth = await requestJson(baseUrl, "GET", "/api/admin/overview");
    assert.equal(unauth.status, 401);

    const login = await requestJson(baseUrl, "POST", "/api/admin/login", { pin: "rayagada2026" });
    assert.equal(login.status, 200);
    const authHeader = { Authorization: `Bearer ${login.body.token}` };

    // Submit & approve review
    const revCreate = await requestJson(baseUrl, "POST", "/api/reviews", {
      author: "Smita Das",
      location: "Rayagada",
      rating: 5,
      quote: "Lovely handcrafted lamps and calm showroom ambience.",
    });
    assert.equal(revCreate.status, 201);
    assert.equal(revCreate.body.review.status, "pending");

    const revApprove = await requestJson(
      baseUrl,
      "PATCH",
      `/api/reviews/${revCreate.body.review.id}`,
      { status: "approved" },
      authHeader
    );
    assert.equal(revApprove.status, 200);
    assert.equal(revApprove.body.review.status, "approved");

    // Create, update, and delete product with 1x1 PNG upload
    const tinyPng =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    const created = await requestJson(
      baseUrl,
      "POST",
      "/api/products",
      {
        name: "Koraput Brass Lantern",
        category: "Lighting",
        price: 1999,
        description: "Hand-cast lantern for calm evening corners.",
        imageData: tinyPng,
      },
      authHeader
    );
    assert.equal(created.status, 201);
    assert.ok(created.body.product.image.startsWith("/images/uploads/"));

    const updated = await requestJson(
      baseUrl,
      "PUT",
      `/api/products/${created.body.product.id}`,
      { price: 2150 },
      authHeader
    );
    assert.equal(updated.status, 200);
    assert.equal(updated.body.product.price, 2150);

    const deleted = await requestJson(
      baseUrl,
      "DELETE",
      `/api/products/${created.body.product.id}`,
      null,
      authHeader
    );
    assert.equal(deleted.status, 200);
  });
});
