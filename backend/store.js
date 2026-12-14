"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const {
  DEFAULT_CONFIG,
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
} = require("./defaults");

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB per uploaded product image

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
    this.statusCode = 400;
  }
}

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = "NotFoundError";
    this.statusCode = 404;
  }
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function cleanText(value, maxLength = 300) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * JSON file-backed store with atomic writes and schema validation.
 */
class Store {
  constructor(rootDir) {
    this.rootDir = rootDir;
    this.dataDir = path.join(rootDir, "data");
    this.uploadsDir = path.join(rootDir, "images", "uploads");
    this.files = {
      config: path.join(this.dataDir, "config.json"),
      categories: path.join(this.dataDir, "categories.json"),
      products: path.join(this.dataDir, "products.json"),
      reviews: path.join(this.dataDir, "reviews.json"),
      enquiries: path.join(this.dataDir, "enquiries.json"),
    };
    this.ensureSeeded();
  }

  ensureSeeded() {
    fs.mkdirSync(this.dataDir, { recursive: true });
    fs.mkdirSync(this.uploadsDir, { recursive: true });

    if (!fs.existsSync(this.files.config)) {
      this.writeJson("config", DEFAULT_CONFIG);
    }
    if (!fs.existsSync(this.files.categories)) {
      this.writeJson("categories", DEFAULT_CATEGORIES);
    }
    if (!fs.existsSync(this.files.products)) {
      this.writeJson("products", DEFAULT_PRODUCTS);
    }
    if (!fs.existsSync(this.files.reviews)) {
      this.writeJson("reviews", DEFAULT_REVIEWS);
    }
    if (!fs.existsSync(this.files.enquiries)) {
      this.writeJson("enquiries", []);
    }
  }

  readJson(key) {
    const raw = fs.readFileSync(this.files[key], "utf8");
    return JSON.parse(raw);
  }

  writeJson(key, data) {
    const target = this.files[key];
    const tmpPath = `${target}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + "\n", "utf8");
    fs.renameSync(tmpPath, target);
  }

  /* ------------------------------------------------------------------------
     Public Storefront Reads
     ------------------------------------------------------------------------ */

  getPublicConfig() {
    const cfg = this.readJson("config");
    const { adminPin: _hidden, ...publicCfg } = cfg;
    return publicCfg;
  }

  getFullConfig() {
    return this.readJson("config");
  }

  getCategories() {
    return this.readJson("categories");
  }

  listProducts({ category = "All", q = "" } = {}) {
    const products = this.readJson("products");
    const query = String(q || "").trim().toLowerCase();
    const cat = String(category || "All").trim();

    return products.filter((item) => {
      if (cat && cat !== "All" && item.category !== cat) return false;
      if (!query) return true;
      const haystack = `${item.name} ${item.category} ${item.description} ${item.price}`.toLowerCase();
      return haystack.includes(query);
    });
  }

  listApprovedReviews() {
    return this.readJson("reviews").filter((rev) => rev.status === "approved");
  }

  getStorefrontPayload() {
    return {
      config: this.getPublicConfig(),
      categories: this.getCategories(),
      products: this.listProducts(),
      reviews: this.listApprovedReviews(),
    };
  }

  /* ------------------------------------------------------------------------
     Enquiries & Styling Requests
     ------------------------------------------------------------------------ */

  createEnquiry(input) {
    const name = cleanText(input?.name, 80);
    const phoneRaw = cleanText(input?.phone, 24);
    const area = cleanText(input?.area, 80) || "Rayagada";
    const interest = cleanText(input?.interest, 100) || "New Home Styling";
    const productName = cleanText(input?.productName, 120);
    const message = cleanText(input?.message, 600);

    if (name.length < 2) {
      throw new ValidationError("Please enter your name (at least 2 characters).");
    }

    const digits = phoneRaw.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) {
      throw new ValidationError("Please enter a valid 10-digit mobile or WhatsApp number.");
    }

    if (message.length < 5) {
      throw new ValidationError("Please share a short note about your space or enquiry.");
    }

    const enquiries = this.readJson("enquiries");
    const record = {
      id: `ENQ-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
      name,
      phone: phoneRaw,
      area,
      interest,
      productName,
      message,
      status: "new",
      createdAt: new Date().toISOString(),
    };

    enquiries.unshift(record);
    this.writeJson("enquiries", enquiries);
    return record;
  }

  listEnquiries() {
    return this.readJson("enquiries");
  }

  updateEnquiryStatus(id, status) {
    const allowed = new Set(["new", "contacted", "completed"]);
    if (!allowed.has(status)) {
      throw new ValidationError("Invalid enquiry status. Use new, contacted, or completed.");
    }

    const enquiries = this.readJson("enquiries");
    const idx = enquiries.findIndex((item) => item.id === id);
    if (idx === -1) {
      throw new NotFoundError("Enquiry not found.");
    }

    enquiries[idx] = {
      ...enquiries[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    this.writeJson("enquiries", enquiries);
    return enquiries[idx];
  }

  deleteEnquiry(id) {
    const enquiries = this.readJson("enquiries");
    const filtered = enquiries.filter((item) => item.id !== id);
    if (filtered.length === enquiries.length) {
      throw new NotFoundError("Enquiry not found.");
    }
    this.writeJson("enquiries", filtered);
    return { deleted: true, id };
  }

  /* ------------------------------------------------------------------------
     Customer Reviews & Moderation
     ------------------------------------------------------------------------ */

  createReview(input) {
    const author = cleanText(input?.author, 80);
    const location = cleanText(input?.location, 80) || "Rayagada, Odisha";
    const quote = cleanText(input?.quote, 500);
    const rating = Number(input?.rating);

    if (author.length < 2) {
      throw new ValidationError("Please enter your name.");
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new ValidationError("Rating must be between 1 and 5 stars.");
    }
    if (quote.length < 10) {
      throw new ValidationError("Please write a short review (at least 10 characters).");
    }

    const reviews = this.readJson("reviews");
    const record = {
      id: `rev-${crypto.randomBytes(4).toString("hex")}`,
      author,
      location,
      rating,
      quote,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    reviews.unshift(record);
    this.writeJson("reviews", reviews);
    return record;
  }

  listAllReviews() {
    return this.readJson("reviews");
  }

  updateReviewStatus(id, status) {
    const allowed = new Set(["approved", "pending", "hidden"]);
    if (!allowed.has(status)) {
      throw new ValidationError("Invalid review status.");
    }

    const reviews = this.readJson("reviews");
    const idx = reviews.findIndex((item) => item.id === id);
    if (idx === -1) {
      throw new NotFoundError("Review not found.");
    }

    reviews[idx] = {
      ...reviews[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    this.writeJson("reviews", reviews);
    return reviews[idx];
  }

  deleteReview(id) {
    const reviews = this.readJson("reviews");
    const filtered = reviews.filter((item) => item.id !== id);
    if (filtered.length === reviews.length) {
      throw new NotFoundError("Review not found.");
    }
    this.writeJson("reviews", filtered);
    return { deleted: true, id };
  }

  /* ------------------------------------------------------------------------
     Products CRUD & Local Image Upload
     ------------------------------------------------------------------------ */

  saveUploadedImage(dataUrl, baseName) {
    const match = String(dataUrl || "").match(/^data:image\/(png|jpe?g|webp);base64,([A-Za-z0-9+/=]+)$/i);
    if (!match) {
      throw new ValidationError("Image upload must be a valid PNG, JPG, or WebP file.");
    }

    const ext = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      throw new ValidationError("Uploaded image must be smaller than 3 MB.");
    }

    fs.mkdirSync(this.uploadsDir, { recursive: true });
    const safeSlug = slugify(baseName) || "product";
    const filename = `${safeSlug}-${crypto.randomBytes(3).toString("hex")}.${ext}`;
    fs.writeFileSync(path.join(this.uploadsDir, filename), buffer);
    return `/images/uploads/${filename}`;
  }

  resolveProductImage(input, productName, existingImage = null) {
    if (input?.imageData) {
      return this.saveUploadedImage(input.imageData, productName);
    }

    const imageUrl = cleanText(input?.image, 500);
    if (!imageUrl) {
      if (existingImage) return existingImage;
      throw new ValidationError("Please provide a product image URL or upload an image file.");
    }

    const isAllowedPath =
      imageUrl.startsWith("https://") ||
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("/images/") ||
      imageUrl.startsWith("images/");

    if (!isAllowedPath) {
      throw new ValidationError("Image must be an https:// URL or local /images/ path.");
    }

    return imageUrl;
  }

  validateProductPayload(input, existing = null) {
    const categories = new Set(this.getCategories().map((c) => c.name));
    const name = cleanText(input?.name ?? existing?.name, 100);
    const category = cleanText(input?.category ?? existing?.category, 60);
    const price = Number(input?.price ?? existing?.price);
    const description = cleanText(input?.description ?? existing?.description, 320);
    const alt = cleanText(input?.alt ?? existing?.alt, 180) || `${name} home decor piece`;

    if (name.length < 2) {
      throw new ValidationError("Product name must be at least 2 characters.");
    }
    if (!categories.has(category)) {
      throw new ValidationError("Please choose a valid store category.");
    }
    if (!Number.isFinite(price) || price < 1 || price > 500000) {
      throw new ValidationError("Price must be between ₹1 and ₹5,00,000.");
    }
    if (description.length < 8) {
      throw new ValidationError("Please enter a concise product description (at least 8 characters).");
    }

    const image = this.resolveProductImage(input, name, existing?.image);

    return {
      name,
      category,
      price: Math.round(price),
      description,
      image,
      alt,
    };
  }

  createProduct(input) {
    const validated = this.validateProductPayload(input);
    const products = this.readJson("products");

    let baseId = slugify(validated.name) || "decor-item";
    let id = baseId;
    if (products.some((p) => p.id === id)) {
      id = `${baseId}-${crypto.randomBytes(2).toString("hex")}`;
    }

    const created = { id, ...validated };
    products.unshift(created);
    this.writeJson("products", products);
    return created;
  }

  updateProduct(id, input) {
    const products = this.readJson("products");
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) {
      throw new NotFoundError("Product not found.");
    }

    const updatedFields = this.validateProductPayload(input, products[idx]);
    products[idx] = {
      ...products[idx],
      ...updatedFields,
    };
    this.writeJson("products", products);
    return products[idx];
  }

  deleteProduct(id) {
    const products = this.readJson("products");
    const target = products.find((p) => p.id === id);
    if (!target) {
      throw new NotFoundError("Product not found.");
    }

    const remaining = products.filter((p) => p.id !== id);
    this.writeJson("products", remaining);

    // Clean up local uploaded image if it lives inside /images/uploads/
    if (target.image && target.image.startsWith("/images/uploads/")) {
      const filePath = path.join(this.rootDir, target.image.replace(/^\//, ""));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    return { deleted: true, id };
  }

  /* ------------------------------------------------------------------------
     Shop Config Updates & Admin Overview
     ------------------------------------------------------------------------ */

  updateConfig(input) {
    const current = this.readJson("config");
    const nextName = cleanText(input?.name ?? current.name, 80);
    const nextTagline = cleanText(input?.tagline ?? current.tagline, 140);
    const nextPhone = cleanText(input?.phoneDisplay ?? current.phoneDisplay, 30);
    const nextWa = cleanText(input?.whatsappNumber ?? current.whatsappNumber, 15).replace(/\D/g, "");
    const nextAddress = cleanText(input?.address ?? current.address, 200);
    const nextWeekday = cleanText(input?.hoursWeekday ?? current.hoursWeekday, 80);
    const nextSunday = cleanText(input?.hoursSunday ?? current.hoursSunday, 80);
    const nextPin = input?.adminPin ? cleanText(input.adminPin, 40) : current.adminPin;

    if (nextName.length < 2) {
      throw new ValidationError("Shop name cannot be empty.");
    }
    if (nextWa.length < 10) {
      throw new ValidationError("WhatsApp number must include country code + 10 digits (e.g. 919437000000).");
    }
    if (nextPin.length < 4) {
      throw new ValidationError("Admin PIN must be at least 4 characters.");
    }

    const phoneDigits = nextPhone.replace(/\D/g, "");
    const updated = {
      ...current,
      name: nextName,
      tagline: nextTagline,
      phoneDisplay: nextPhone,
      phoneHref: phoneDigits ? `tel:+${phoneDigits}` : current.phoneHref,
      whatsappNumber: nextWa,
      address: nextAddress,
      hoursWeekday: nextWeekday,
      hoursSunday: nextSunday,
      adminPin: nextPin,
    };

    this.writeJson("config", updated);
    const { adminPin: _hidden, ...publicCfg } = updated;
    return publicCfg;
  }

  getAdminOverview() {
    return {
      config: this.getPublicConfig(),
      categories: this.getCategories(),
      products: this.listProducts(),
      enquiries: this.listEnquiries(),
      reviews: this.listAllReviews(),
    };
  }
}

module.exports = {
  Store,
  ValidationError,
  NotFoundError,
};
