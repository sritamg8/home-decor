"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Loads or generates a persistent HMAC signing key inside dataDir.
 */
function getSigningSecret(dataDir) {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }

  fs.mkdirSync(dataDir, { recursive: true });
  const secretPath = path.join(dataDir, ".session-secret");

  if (fs.existsSync(secretPath)) {
    const existing = fs.readFileSync(secretPath, "utf8").trim();
    if (existing.length >= 32) {
      return existing;
    }
  }

  const generated = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(secretPath, generated, "utf8");
  return generated;
}

/**
 * Constant-time string equality check.
 */
function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies the shop-owner admin PIN against env override or stored config.
 */
function verifyAdminPin(candidatePin, storedConfigPin) {
  const expected = process.env.ADMIN_PIN || storedConfigPin || "rayagada2026";
  return safeEqual(String(candidatePin || "").trim(), String(expected).trim());
}

/**
 * Creates an HMAC-signed stateless admin session token.
 */
function createAdminToken(dataDir) {
  const secret = getSigningSecret(dataDir);
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString("hex"),
    }),
    "utf8"
  ).toString("base64url");

  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

/**
 * Validates an incoming Bearer token or X-Admin-Pin header.
 */
function isAuthorizedRequest(req, dataDir, storedConfigPin) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    const parts = token.split(".");
    if (parts.length !== 2) return false;

    const [payload, sig] = parts;
    const secret = getSigningSecret(dataDir);
    const expectedSig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
    if (!safeEqual(sig, expectedSig)) return false;

    try {
      const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
      return parsed.role === "admin" && typeof parsed.exp === "number" && parsed.exp > Date.now();
    } catch {
      return false;
    }
  }

  const pinHeader = req.headers["x-admin-pin"];
  if (pinHeader) {
    return verifyAdminPin(pinHeader, storedConfigPin);
  }

  return false;
}

module.exports = {
  verifyAdminPin,
  createAdminToken,
  isAuthorizedRequest,
};
