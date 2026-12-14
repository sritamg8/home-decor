"use strict";

const TOKEN_STORAGE_KEY = "aangan_admin_token";

const adminState = {
  token: sessionStorage.getItem(TOKEN_STORAGE_KEY) || "",
  overview: null,
};

const el = {
  shopName: document.getElementById("admin-shop-name"),
  logoutBtn: document.getElementById("logout-btn"),
  loginView: document.getElementById("login-view"),
  dashboardView: document.getElementById("dashboard-view"),
  loginForm: document.getElementById("login-form"),
  loginError: document.getElementById("login-error"),
  pinInput: document.getElementById("admin-pin"),
  toast: document.getElementById("global-toast"),
  kpiProducts: document.getElementById("kpi-products"),
  kpiEnquiries: document.getElementById("kpi-enquiries"),
  kpiPendingReviews: document.getElementById("kpi-pending-reviews"),
  kpiApprovedReviews: document.getElementById("kpi-approved-reviews"),
  enquiriesList: document.getElementById("enquiries-list"),
  productsGrid: document.getElementById("admin-products-grid"),
  reviewsList: document.getElementById("admin-reviews-list"),
  refreshBtn: document.getElementById("refresh-btn"),
  newProductBtn: document.getElementById("new-product-btn"),
  productForm: document.getElementById("product-form"),
  productFormTitle: document.getElementById("product-form-title"),
  cancelProductBtn: document.getElementById("cancel-product-btn"),
  productFormStatus: document.getElementById("product-form-status"),
  prodId: document.getElementById("prod-id"),
  prodName: document.getElementById("prod-name"),
  prodCategory: document.getElementById("prod-category"),
  prodPrice: document.getElementById("prod-price"),
  prodImageUrl: document.getElementById("prod-image-url"),
  prodImageFile: document.getElementById("prod-image-file"),
  prodAlt: document.getElementById("prod-alt"),
  prodDesc: document.getElementById("prod-desc"),
  settingsForm: document.getElementById("settings-form"),
  settingsStatus: document.getElementById("settings-status"),
};

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function showToast(message) {
  if (!el.toast) return;
  el.toast.textContent = message;
  el.toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.toast.hidden = true;
  }, 3500);
}

async function apiFetch(url, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (adminState.token) {
    headers.Authorization = `Bearer ${adminState.token}`;
  }

  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    signOut();
    throw new Error(data.error || "Session expired. Please sign in again.");
  }
  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }
  return data;
}

function signOut() {
  adminState.token = "";
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  el.dashboardView.hidden = true;
  el.loginView.hidden = false;
  el.logoutBtn.hidden = true;
}

async function loadOverview() {
  const data = await apiFetch("/api/admin/overview");
  adminState.overview = data;

  if (data.config?.name && el.shopName) {
    el.shopName.textContent = data.config.name;
  }

  el.loginView.hidden = true;
  el.dashboardView.hidden = false;
  el.logoutBtn.hidden = false;

  renderKpis(data);
  renderCategoryOptions(data.categories || []);
  renderEnquiries(data.enquiries || []);
  renderProducts(data.products || []);
  renderReviews(data.reviews || []);
  populateSettingsForm(data.config || {});
}

function renderKpis(data) {
  const products = data.products || [];
  const enquiries = data.enquiries || [];
  const reviews = data.reviews || [];

  el.kpiProducts.textContent = String(products.length);
  el.kpiEnquiries.textContent = String(enquiries.filter((e) => e.status === "new").length);
  el.kpiPendingReviews.textContent = String(reviews.filter((r) => r.status === "pending").length);
  el.kpiApprovedReviews.textContent = String(reviews.filter((r) => r.status === "approved").length);
}

function renderCategoryOptions(categories) {
  el.prodCategory.innerHTML = categories
    .map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`)
    .join("");
}

function renderEnquiries(enquiries) {
  if (!enquiries.length) {
    el.enquiriesList.innerHTML = `<div class="item-card"><p class="muted">No customer enquiries received yet.</p></div>`;
    return;
  }

  el.enquiriesList.innerHTML = enquiries
    .map((item) => {
      const waDigits = String(item.phone || "").replace(/\D/g, "");
      const waPrefix = waDigits.length === 10 ? `91${waDigits}` : waDigits;
      const replyText = encodeURIComponent(`Namaste ${item.name}! Thank you for reaching out to ${adminState.overview?.config?.name || "Aangan Home"} regarding ${item.interest}.`);
      const waHref = waPrefix ? `https://wa.me/${waPrefix}?text=${replyText}` : "#";
      const dateText = new Date(item.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

      return `
        <article class="item-card">
          <div class="item-card-top">
            <div>
              <h3>${escapeHtml(item.name)} &middot; <span class="item-meta">${escapeHtml(item.phone)}</span></h3>
              <p class="item-meta">${escapeHtml(item.id)} &middot; ${escapeHtml(item.area)} &middot; ${escapeHtml(item.interest)} &middot; ${escapeHtml(dateText)}</p>
            </div>
            <span class="pill status-${escapeHtml(item.status)}">${escapeHtml(item.status)}</span>
          </div>
          <p>${escapeHtml(item.message)}</p>
          <div class="item-actions">
            <select class="inline-select" data-enq-status="${escapeHtml(item.id)}" aria-label="Update enquiry status">
              <option value="new" ${item.status === "new" ? "selected" : ""}>New</option>
              <option value="contacted" ${item.status === "contacted" ? "selected" : ""}>Contacted</option>
              <option value="completed" ${item.status === "completed" ? "selected" : ""}>Completed</option>
            </select>
            ${waPrefix ? `<a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Reply on WhatsApp</a>` : ""}
            <button type="button" class="btn btn-danger btn-sm" data-enq-delete="${escapeHtml(item.id)}">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");

  el.enquiriesList.querySelectorAll("[data-enq-status]").forEach((select) => {
    select.addEventListener("change", async () => {
      try {
        await apiFetch(`/api/enquiries/${encodeURIComponent(select.dataset.enqStatus)}`, {
          method: "PATCH",
          body: JSON.stringify({ status: select.value }),
        });
        showToast("Enquiry status updated.");
        await loadOverview();
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  el.enquiriesList.querySelectorAll("[data-enq-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await apiFetch(`/api/enquiries/${encodeURIComponent(btn.dataset.enqDelete)}`, { method: "DELETE" });
        showToast("Enquiry deleted.");
        await loadOverview();
      } catch (err) {
        showToast(err.message);
      }
    });
  });
}

function renderProducts(products) {
  el.productsGrid.innerHTML = products
    .map(
      (prod) => `
      <article class="admin-product-card">
        <img src="${escapeHtml(prod.image)}" alt="${escapeHtml(prod.alt || prod.name)}" loading="lazy">
        <div class="admin-product-body">
          <div class="admin-product-head">
            <h3>${escapeHtml(prod.name)}</h3>
            <strong>₹${Number(prod.price).toLocaleString("en-IN")}</strong>
          </div>
          <span class="item-meta">${escapeHtml(prod.category)}</span>
          <p class="item-meta">${escapeHtml(prod.description)}</p>
          <div class="item-actions" style="margin-top:auto; padding-top:8px;">
            <button type="button" class="btn btn-outline btn-sm" data-prod-edit="${escapeHtml(prod.id)}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm" data-prod-delete="${escapeHtml(prod.id)}">Delete</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  el.productsGrid.querySelectorAll("[data-prod-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = products.find((p) => p.id === btn.dataset.prodEdit);
      if (!target) return;
      el.productFormTitle.textContent = `Edit: ${target.name}`;
      el.prodId.value = target.id;
      el.prodName.value = target.name;
      el.prodCategory.value = target.category;
      el.prodPrice.value = String(target.price);
      el.prodImageUrl.value = target.image;
      el.prodImageFile.value = "";
      el.prodAlt.value = target.alt || "";
      el.prodDesc.value = target.description;
      el.productFormStatus.textContent = "";
      el.productForm.hidden = false;
      el.productForm.scrollIntoView({ behavior: "smooth" });
    });
  });

  el.productsGrid.querySelectorAll("[data-prod-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await apiFetch(`/api/products/${encodeURIComponent(btn.dataset.prodDelete)}`, { method: "DELETE" });
        showToast("Product removed from catalogue.");
        await loadOverview();
      } catch (err) {
        showToast(err.message);
      }
    });
  });
}

function renderReviews(reviews) {
  if (!reviews.length) {
    el.reviewsList.innerHTML = `<div class="item-card"><p class="muted">No reviews yet.</p></div>`;
    return;
  }

  el.reviewsList.innerHTML = reviews
    .map(
      (rev) => `
      <article class="item-card">
        <div class="item-card-top">
          <div>
            <h3>${escapeHtml(rev.author)} &middot; ${"★".repeat(Number(rev.rating) || 5)}</h3>
            <p class="item-meta">${escapeHtml(rev.location)}</p>
          </div>
          <span class="pill status-${escapeHtml(rev.status)}">${escapeHtml(rev.status)}</span>
        </div>
        <p>&ldquo;${escapeHtml(rev.quote)}&rdquo;</p>
        <div class="item-actions">
          <button type="button" class="btn btn-outline btn-sm" data-rev-status="approved" data-rev-id="${escapeHtml(rev.id)}">Approve</button>
          <button type="button" class="btn btn-outline btn-sm" data-rev-status="hidden" data-rev-id="${escapeHtml(rev.id)}">Hide</button>
          <button type="button" class="btn btn-danger btn-sm" data-rev-delete="${escapeHtml(rev.id)}">Delete</button>
        </div>
      </article>
    `
    )
    .join("");

  el.reviewsList.querySelectorAll("[data-rev-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await apiFetch(`/api/reviews/${encodeURIComponent(btn.dataset.revId)}`, {
          method: "PATCH",
          body: JSON.stringify({ status: btn.dataset.revStatus }),
        });
        showToast(`Review marked as ${btn.dataset.revStatus}.`);
        await loadOverview();
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  el.reviewsList.querySelectorAll("[data-rev-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await apiFetch(`/api/reviews/${encodeURIComponent(btn.dataset.revDelete)}`, { method: "DELETE" });
        showToast("Review deleted.");
        await loadOverview();
      } catch (err) {
        showToast(err.message);
      }
    });
  });
}

function populateSettingsForm(cfg) {
  document.getElementById("cfg-name").value = cfg.name || "";
  document.getElementById("cfg-tagline").value = cfg.tagline || "";
  document.getElementById("cfg-phone").value = cfg.phoneDisplay || "";
  document.getElementById("cfg-wa").value = cfg.whatsappNumber || "";
  document.getElementById("cfg-address").value = cfg.address || "";
  document.getElementById("cfg-hours-week").value = cfg.hoursWeekday || "";
  document.getElementById("cfg-pin").value = "";
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read selected image file."));
    reader.readAsDataURL(file);
  });
}

function initTabs() {
  const tabs = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      tabs.forEach((t) => {
        const active = t.dataset.tab === target;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        p.hidden = p.dataset.panel !== target;
      });
    });
  });
}

function initForms() {
  el.loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    el.loginError.textContent = "";
    try {
      const data = await apiFetch("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ pin: el.pinInput.value }),
      });
      adminState.token = data.token;
      sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      el.pinInput.value = "";
      await loadOverview();
    } catch (err) {
      el.loginError.textContent = err.message;
    }
  });

  el.logoutBtn.addEventListener("click", signOut);
  el.refreshBtn.addEventListener("click", () => loadOverview().then(() => showToast("Refreshed.")));

  el.newProductBtn.addEventListener("click", () => {
    el.productForm.reset();
    el.prodId.value = "";
    el.productFormTitle.textContent = "Add New Product";
    el.productFormStatus.textContent = "";
    el.productForm.hidden = false;
  });

  el.cancelProductBtn.addEventListener("click", () => {
    el.productForm.hidden = true;
  });

  el.productForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    el.productFormStatus.textContent = "Saving...";
    el.productFormStatus.classList.remove("is-error");

    try {
      const payload = {
        name: el.prodName.value.trim(),
        category: el.prodCategory.value,
        price: Number(el.prodPrice.value),
        image: el.prodImageUrl.value.trim(),
        alt: el.prodAlt.value.trim(),
        description: el.prodDesc.value.trim(),
      };

      const file = el.prodImageFile.files[0];
      if (file) {
        payload.imageData = await readFileAsDataUrl(file);
      }

      const existingId = el.prodId.value.trim();
      if (existingId) {
        await apiFetch(`/api/products/${encodeURIComponent(existingId)}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("Product updated.");
      } else {
        await apiFetch("/api/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("New product added to catalogue.");
      }

      el.productForm.hidden = true;
      await loadOverview();
    } catch (err) {
      el.productFormStatus.textContent = err.message;
      el.productFormStatus.classList.add("is-error");
    }
  });

  el.settingsForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    el.settingsStatus.textContent = "Saving...";
    el.settingsStatus.classList.remove("is-error");

    try {
      const payload = {
        name: document.getElementById("cfg-name").value.trim(),
        tagline: document.getElementById("cfg-tagline").value.trim(),
        phoneDisplay: document.getElementById("cfg-phone").value.trim(),
        whatsappNumber: document.getElementById("cfg-wa").value.trim(),
        address: document.getElementById("cfg-address").value.trim(),
        hoursWeekday: document.getElementById("cfg-hours-week").value.trim(),
      };
      const newPin = document.getElementById("cfg-pin").value.trim();
      if (newPin) {
        payload.adminPin = newPin;
      }

      await apiFetch("/api/config", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      el.settingsStatus.textContent = "Settings saved.";
      showToast("Storefront settings updated.");
      await loadOverview();
    } catch (err) {
      el.settingsStatus.textContent = err.message;
      el.settingsStatus.classList.add("is-error");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  initForms();
  if (adminState.token) {
    loadOverview().catch(() => signOut());
  }
});
