/* ==========================================================================
   Aangan Home — Interactive Catalogue, Filters, Search & WhatsApp Enquiries
   Edit SHOP_CONFIG and PRODUCTS below to update store details or inventory.
   ========================================================================== */

/**
 * Storefront configuration — update shop name, tagline, phone, or WhatsApp
 * number here and the whole page updates automatically.
 */
const SHOP_CONFIG = {
  name: "Aangan Home",
  tagline: "Handcrafted warmth for thoughtful Indian homes",
  phoneDisplay: "+91 94370 00000",
  phoneHref: "tel:+919437000000",
  whatsappNumber: "919437000000", // Country code + 10-digit number, no '+' or spaces
  city: "Rayagada, Odisha",
};

/**
 * Eight core store categories rendered in the arch-cropped "Shop by Category"
 * grid and the collection filter chips.
 */
const CATEGORIES = [
  {
    name: "Wall Decor",
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=700&q=80",
    alt: "Curated gallery wall with framed minimalist artwork in a warm living room",
  },
  {
    name: "Lighting",
    image: "https://images.unsplash.com/photo-1557729292-f97e48e056ef?auto=format&fit=crop&w=700&q=80",
    alt: "Warm-toned bedside and living room table lamp casting soft ambient light",
  },
  {
    name: "Decorative Items",
    image: "https://images.unsplash.com/photo-1767039770798-89ed11c842d6?auto=format&fit=crop&w=700&q=80",
    alt: "Handcrafted earthenware and ceramic vases arranged on a wooden display",
  },
  {
    name: "Wall Clocks",
    image: "https://images.unsplash.com/photo-1653854778576-34a0ca803f6b?auto=format&fit=crop&w=700&q=80",
    alt: "Classic decorative wall clock and accent mirror styled on a warm wall",
  },
  {
    name: "Artificial Flowers",
    image: "https://images.unsplash.com/photo-1781875483636-a5db78e2978d?auto=format&fit=crop&w=700&q=80",
    alt: "Dried pampas grass and botanical stems arranged in a ceramic vase in sunlight",
  },
  {
    name: "Furniture",
    image: "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=700&q=80",
    alt: "Solid wood and woven rattan sideboard styled in a calm living space",
  },
  {
    name: "Showpieces",
    image: "https://images.unsplash.com/photo-1537948756265-406a522f1a45?auto=format&fit=crop&w=700&q=80",
    alt: "Handcrafted terracotta and ceramic tabletop showpieces in warm light",
  },
  {
    name: "Home Accessories",
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=700&q=80",
    alt: "Textured neutral cotton cushions and woven throw styled on a sofa",
  },
];

/**
 * Easy-to-edit Product Catalogue (16 sample items from ₹599 to ₹12,999).
 * Add, remove, or edit objects here to update the grid automatically.
 */
const PRODUCTS = [
  {
    id: "kansa-arch-mirror",
    name: "Kansa Arch Wall Mirror",
    category: "Wall Decor",
    price: 4499,
    description: "Brushed brass-toned arched wall mirror that brings warm daylight into foyers and dressers.",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
    alt: "Arched statement wall mirror styled above a wooden console",
  },
  {
    id: "botanical-triptych",
    name: "Botanical Linen Framed Prints",
    category: "Wall Decor",
    price: 2850,
    description: "Set of muted botanical art prints mounted in seasoned teakwood frames ready to hang.",
    image: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80",
    alt: "Framed minimalist wall prints arranged above a neutral sofa",
  },
  {
    id: "bastar-brass-lamp",
    name: "Bastar Brass & Linen Table Lamp",
    category: "Lighting",
    price: 3299,
    description: "Aged antique-brass base topped with a breathable oatmeal cotton-linen drum shade.",
    image: "https://images.unsplash.com/photo-1557729292-f97e48e056ef?auto=format&fit=crop&w=800&q=80",
    alt: "Table lamp with warm glowing shade on a living room side table",
  },
  {
    id: "cane-pendant-lantern",
    name: "Warm Glow Pendant Chandelier",
    category: "Lighting",
    price: 2499,
    description: "Warm architectural pendant light designed for dining tables, reading nooks, and balconies.",
    image: "https://images.unsplash.com/photo-1515263371158-a88d415ae686?auto=format&fit=crop&w=800&q=80",
    alt: "Warm indoor pendant lighting fixture illuminating a modern dining corner",
  },
  {
    id: "fluted-amphora-vase",
    name: "Terracotta Fluted Amphora Vase",
    category: "Decorative Items",
    price: 1299,
    description: "Kiln-fired matte stoneware vase suited for entryway consoles, dining centres, and shelves.",
    image: "https://images.unsplash.com/photo-1767039770798-89ed11c842d6?auto=format&fit=crop&w=800&q=80",
    alt: "Handcrafted matte ceramic and earthenware vases in earthy tones",
  },
  {
    id: "hammered-brass-urli",
    name: "Hammered Brass Urli & Platter",
    category: "Decorative Items",
    price: 1899,
    description: "Traditional handcrafted brass accent bowl for floating jasmine petals, marigolds, or tea-lights.",
    image: "https://images.unsplash.com/photo-1537948756265-406a522f1a45?auto=format&fit=crop&w=800&q=80",
    alt: "Warm artisan tabletop ceramics and decorative brass accents",
  },
  {
    id: "walnut-brass-clock",
    name: "Minimal Walnut & Brass Wall Clock",
    category: "Wall Clocks",
    price: 2199,
    description: "Silent non-ticking quartz movement set into a smooth walnut frame with brushed brass hands.",
    image: "https://images.unsplash.com/photo-1786953835773-414f5ac806e7?auto=format&fit=crop&w=800&q=80",
    alt: "Minimalist geometric wall clock mounted on a clean interior wall",
  },
  {
    id: "heritage-gallery-clock",
    name: "Heritage Manor Wall Clock",
    category: "Wall Clocks",
    price: 2750,
    description: "Classic ivory dial with refined dark numerals crafted to anchor living and dining walls.",
    image: "https://images.unsplash.com/photo-1653854778576-34a0ca803f6b?auto=format&fit=crop&w=800&q=80",
    alt: "Classic heritage-inspired wall clock styled with a framed mirror",
  },
  {
    id: "pampas-ceramic-set",
    name: "Sun-Dried Pampas & Vase Set",
    category: "Artificial Flowers",
    price: 1450,
    description: "Plume-soft natural-toned faux pampas stems paired with an artisan matte cream vessel.",
    image: "https://images.unsplash.com/photo-1781875483636-a5db78e2978d?auto=format&fit=crop&w=800&q=80",
    alt: "Natural beige pampas grass stems in a vase bathed in warm sunlight",
  },
  {
    id: "meadow-floral-bunch",
    name: "Ivory Meadow Dried Bouquet",
    category: "Artificial Flowers",
    price: 899,
    description: "Zero-maintenance dusty neutral botanical bunch styled for bedside tables and tall jars.",
    image: "https://images.unsplash.com/photo-1756767236316-1e8196a67fd2?auto=format&fit=crop&w=800&q=80",
    alt: "Soft dried floral arrangement styled in a quiet neutral room",
  },
  {
    id: "sheesham-cane-sideboard",
    name: "Sheesham & Cane Accent Chair",
    category: "Furniture",
    price: 12999,
    description: "Seasoned solid wood lounge piece with breathable woven cane panels for living corners.",
    image: "https://images.unsplash.com/photo-1624304314520-8acb626f91f9?auto=format&fit=crop&w=800&q=80",
    alt: "Handcrafted solid wood accent chair and side table in warm light",
  },
  {
    id: "walnut-console-table",
    name: "Fluted Walnut Entry Console",
    category: "Furniture",
    price: 7499,
    description: "Slim solid-wood hallway console crafted to hold lamps, brass trays, and house keys.",
    image: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80",
    alt: "Minimal wooden console table styled beneath a circular mirror",
  },
  {
    id: "sculpted-arch-vase",
    name: "Grid Ceramic Tabletop Sculpture",
    category: "Showpieces",
    price: 1750,
    description: "Architectural ivory stoneware centerpiece that looks striking on bookshelves with or without stems.",
    image: "https://images.unsplash.com/photo-1793788694924-113785597837?auto=format&fit=crop&w=800&q=80",
    alt: "Sculptural white grid ceramic vase showpiece with botanical stems",
  },
  {
    id: "neutral-horizon-decor",
    name: "Sandstone & Brass Horizon Accent",
    category: "Showpieces",
    price: 1199,
    description: "Compact heirloom-style tabletop accent suited for pooja shelves and coffee table trays.",
    image: "https://images.unsplash.com/photo-1646592473989-68196513244e?auto=format&fit=crop&w=800&q=80",
    alt: "Calm neutral living room shelf styled with sculptural showpieces",
  },
  {
    id: "handloom-cushion-pair",
    name: "Handloom Slub Cushion Set (Pair)",
    category: "Home Accessories",
    price: 999,
    description: "Set of two 16x16 inch oatmeal and warm sand textured cotton covers with concealed zips.",
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80",
    alt: "Soft neutral woven throw pillows arranged on a warm sofa",
  },
  {
    id: "linen-throw-candle",
    name: "Sandalwood & Linen Corner Bundle",
    category: "Home Accessories",
    price: 599,
    description: "Hand-poured warm sandalwood soy candle in a reusable ceramic jar—a classic housewarming gift.",
    image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
    alt: "Cozy bedroom corner styled with soft neutral linen bedding and accents",
  },
];

/* ==========================================================================
   DOM References & State
   ========================================================================== */
const state = {
  activeCategory: "All",
  searchQuery: "",
};

const elements = {
  categoryGrid: document.getElementById("category-grid"),
  filterChips: document.getElementById("filter-chips"),
  productGrid: document.getElementById("product-grid"),
  searchInput: document.getElementById("product-search"),
  clearSearchBtn: document.getElementById("clear-search"),
  resultsCount: document.getElementById("results-count"),
  resetFiltersLink: document.getElementById("reset-filters-link"),
  emptyState: document.getElementById("empty-state"),
  emptyResetBtn: document.getElementById("empty-reset-btn"),
  menuToggle: document.getElementById("menu-toggle"),
  mobileNav: document.getElementById("mobile-nav"),
  headerSearchBtn: document.getElementById("header-search-btn"),
  promoWaBtn: document.getElementById("promo-wa-btn"),
  reviewsGrid: document.getElementById("reviews-grid"),
  enquiryForm: document.getElementById("enquiry-form"),
  enqStatus: document.getElementById("enq-status"),
  enqSubmitBtn: document.getElementById("enq-submit-btn"),
  reviewModal: document.getElementById("review-modal"),
  openReviewModalBtn: document.getElementById("open-review-modal-btn"),
  closeReviewModalBtn: document.getElementById("close-review-modal-btn"),
  reviewForm: document.getElementById("review-form"),
  revStatus: document.getElementById("rev-status"),
  revSubmitBtn: document.getElementById("rev-submit-btn"),
};

/* ==========================================================================
   Helpers
   ========================================================================== */

/**
 * Formats integer price in Indian Rupees (e.g., 12999 -> ₹12,999).
 */
function formatINR(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

/**
 * Builds a pre-filled WhatsApp wa.me link.
 */
function buildWhatsAppUrl(message) {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${SHOP_CONFIG.whatsappNumber}?text=${encoded}`;
}

/**
 * Escapes HTML special characters to keep dynamic DOM markup safe.
 */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Graceful warm SVG placeholder if an external image fails to load offline.
 */
function attachImageFallback(imgElement) {
  imgElement.addEventListener(
    "error",
    () => {
      const fallbackSvg = encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">
          <rect width="600" height="750" fill="#ECECE8"/>
          <path d="M180 560V310C180 243.7 233.7 190 300 190C366.3 190 420 243.7 420 310V560" fill="none" stroke="#8E8E88" stroke-width="3"/>
          <text x="300" y="620" text-anchor="middle" fill="#0F0F0F" font-family="Georgia, serif" font-size="24">${SHOP_CONFIG.name}</text>
        </svg>`
      );
      imgElement.src = `data:image/svg+xml;charset=UTF-8,${fallbackSvg}`;
    },
    { once: true }
  );
}

/* ==========================================================================
   Render Functions
   ========================================================================== */

function hydrateShopConfig() {
  document.querySelectorAll("[data-shop-name]").forEach((el) => {
    el.textContent = SHOP_CONFIG.name;
  });

  document.querySelectorAll("[data-shop-tagline]").forEach((el) => {
    el.textContent = SHOP_CONFIG.tagline;
  });

  document.querySelectorAll("[data-shop-phone-link]").forEach((el) => {
    el.href = SHOP_CONFIG.phoneHref;
    el.textContent = SHOP_CONFIG.phoneDisplay;
  });

  if (SHOP_CONFIG.address) {
    document.querySelectorAll("[data-shop-address]").forEach((el) => {
      el.textContent = SHOP_CONFIG.address;
    });
  }

  const generalMsg = `Namaste ${SHOP_CONFIG.name}! I would like to enquire about home decor pieces at your Rayagada showroom.`;
  document.querySelectorAll("[data-wa-general]").forEach((el) => {
    el.href = buildWhatsAppUrl(generalMsg);
  });

  if (elements.promoWaBtn) {
    const stylingMsg = `Namaste ${SHOP_CONFIG.name}! I am setting up my home in Rayagada and would love a free styling plan on WhatsApp.`;
    elements.promoWaBtn.href = buildWhatsAppUrl(stylingMsg);
  }

  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function renderCategories() {
  if (!elements.categoryGrid) return;

  const countsByCat = PRODUCTS.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});

  elements.categoryGrid.innerHTML = CATEGORIES.map((cat) => {
    const count = countsByCat[cat.name] || 0;
    return `
      <button
        type="button"
        class="category-tile"
        data-category="${escapeHtml(cat.name)}"
        aria-label="Filter collection by ${escapeHtml(cat.name)}"
      >
        <div class="category-arch">
          <img
            src="${escapeHtml(cat.image)}"
            alt="${escapeHtml(cat.alt)}"
            loading="lazy"
            decoding="async"
          >
        </div>
        <span class="category-name">${escapeHtml(cat.name)}</span>
        <span class="category-count">${count} ${count === 1 ? "piece" : "pieces"}</span>
      </button>
    `;
  }).join("");

  elements.categoryGrid.querySelectorAll("img").forEach(attachImageFallback);

  elements.categoryGrid.querySelectorAll(".category-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      const selected = tile.getAttribute("data-category");
      setCategoryFilter(selected);
      document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
    });
  });
}

function renderFilterChips() {
  if (!elements.filterChips) return;

  const chipNames = ["All", ...CATEGORIES.map((c) => c.name)];
  elements.filterChips.innerHTML = chipNames
    .map((name) => {
      const active = state.activeCategory === name;
      return `
        <button
          type="button"
          class="filter-chip ${active ? "is-active" : ""}"
          data-filter="${escapeHtml(name)}"
          aria-pressed="${active}"
        >
          ${escapeHtml(name)}
        </button>
      `;
    })
    .join("");

  elements.filterChips.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      setCategoryFilter(chip.getAttribute("data-filter"));
    });
  });
}

function getFilteredProducts() {
  const query = state.searchQuery.trim().toLowerCase();

  return PRODUCTS.filter((product) => {
    const matchesCategory =
      state.activeCategory === "All" || product.category === state.activeCategory;

    if (!matchesCategory) return false;
    if (!query) return true;

    const searchable = `${product.name} ${product.category} ${product.description} ${product.price}`.toLowerCase();
    return searchable.includes(query);
  });
}

function renderProducts() {
  if (!elements.productGrid) return;

  const filtered = getFilteredProducts();
  const total = PRODUCTS.length;
  const isFiltered = state.activeCategory !== "All" || state.searchQuery.trim() !== "";

  if (elements.resultsCount) {
    const label = filtered.length === 1 ? "piece" : "pieces";
    const categorySuffix =
      state.activeCategory !== "All" ? ` in ${state.activeCategory}` : "";
    elements.resultsCount.textContent = `Showing ${filtered.length} of ${total} ${label}${categorySuffix}`;
  }

  if (elements.resetFiltersLink) {
    elements.resetFiltersLink.hidden = !isFiltered;
  }

  if (filtered.length === 0) {
    elements.productGrid.innerHTML = "";
    elements.emptyState.hidden = false;
    return;
  }

  elements.emptyState.hidden = true;

  elements.productGrid.innerHTML = filtered
    .map((product) => {
      const priceText = formatINR(product.price);
      const waMessage = `Namaste ${SHOP_CONFIG.name}! I'm interested in "${product.name}" (${priceText}) from your collection. Could you please share availability and details?`;
      const waUrl = buildWhatsAppUrl(waMessage);

      return `
        <article class="product-card" data-product-id="${escapeHtml(product.id)}">
          <div class="product-image-wrap">
            <img
              src="${escapeHtml(product.image)}"
              alt="${escapeHtml(product.alt)}"
              loading="lazy"
              decoding="async"
            >
            <span class="product-category-pill">${escapeHtml(product.category)}</span>
          </div>
          <div class="product-body">
            <div class="product-title-row">
              <h3 class="product-title">${escapeHtml(product.name)}</h3>
              <span class="product-price">${escapeHtml(priceText)}</span>
            </div>
            <p class="product-desc">${escapeHtml(product.description)}</p>
            <a
              href="${escapeHtml(waUrl)}"
              class="wa-enquire-btn"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Enquire about ${escapeHtml(product.name)} on WhatsApp"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.03 2a9.93 9.93 0 0 0-8.6 14.9L2 22l5.26-1.38A9.93 9.93 0 1 0 12.03 2Zm5.79 14.07c-.24.68-1.42 1.3-1.97 1.38-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07s.76-2.18 1.03-2.48c.27-.3.59-.38.79-.38h.57c.18 0 .43-.07.67.51.24.59.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.02 2.1 1.34 2.4 1.49.3.15.47.12.64-.08.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.34.07.13.07.73-.17 1.41Z"/>
              </svg>
              Enquire on WhatsApp
            </a>
          </div>
        </article>
      `;
    })
    .join("");

  elements.productGrid.querySelectorAll("img").forEach(attachImageFallback);
}

function renderReviews(reviews) {
  if (!elements.reviewsGrid || !Array.isArray(reviews) || reviews.length === 0) return;

  elements.reviewsGrid.innerHTML = reviews
    .slice(0, 6)
    .map((review) => {
      const ratingCount = Math.min(5, Math.max(1, Number(review.rating) || 5));
      const stars = "&#9733;".repeat(ratingCount);
      return `
        <article class="review-card reveal is-visible">
          <div class="stars" aria-label="${ratingCount} out of 5 stars">
            <span aria-hidden="true">${stars}</span>
          </div>
          <blockquote>&ldquo;${escapeHtml(review.quote)}&rdquo;</blockquote>
          <footer class="review-author">
            <strong>${escapeHtml(review.author)}</strong>
            <span>${escapeHtml(review.location || "Rayagada, Odisha")}</span>
          </footer>
        </article>
      `;
    })
    .join("");
}

/* ==========================================================================
   Interactions & Event Wiring
   ========================================================================== */

function setCategoryFilter(categoryName) {
  state.activeCategory = categoryName || "All";
  renderFilterChips();
  renderProducts();
}

function resetAllFilters() {
  state.activeCategory = "All";
  state.searchQuery = "";
  if (elements.searchInput) {
    elements.searchInput.value = "";
  }
  if (elements.clearSearchBtn) {
    elements.clearSearchBtn.hidden = true;
  }
  renderFilterChips();
  renderProducts();
}

function initSearchAndFilters() {
  if (elements.searchInput) {
    elements.searchInput.addEventListener("input", (event) => {
      state.searchQuery = event.target.value;
      if (elements.clearSearchBtn) {
        elements.clearSearchBtn.hidden = state.searchQuery.length === 0;
      }
      renderProducts();
    });
  }

  if (elements.clearSearchBtn) {
    elements.clearSearchBtn.addEventListener("click", () => {
      state.searchQuery = "";
      elements.searchInput.value = "";
      elements.clearSearchBtn.hidden = true;
      elements.searchInput.focus();
      renderProducts();
    });
  }

  if (elements.resetFiltersLink) {
    elements.resetFiltersLink.addEventListener("click", resetAllFilters);
  }

  if (elements.emptyResetBtn) {
    elements.emptyResetBtn.addEventListener("click", resetAllFilters);
  }

  if (elements.headerSearchBtn && elements.searchInput) {
    elements.headerSearchBtn.addEventListener("click", () => {
      setTimeout(() => elements.searchInput.focus({ preventScroll: true }), 350);
    });
  }
}

function initMobileMenu() {
  if (!elements.menuToggle || !elements.mobileNav) return;

  const closeMenu = () => {
    elements.menuToggle.setAttribute("aria-expanded", "false");
    elements.mobileNav.hidden = true;
  };

  elements.menuToggle.addEventListener("click", () => {
    const isExpanded = elements.menuToggle.getAttribute("aria-expanded") === "true";
    elements.menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    elements.mobileNav.hidden = isExpanded;
  });

  elements.mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !elements.mobileNav.hidden) {
      closeMenu();
      elements.menuToggle.focus();
    }
  });
}

function initScrollReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
  );

  revealItems.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   Backend Integration (Storefront Hydration, Enquiries & Reviews)
   ========================================================================== */

const isHttpHosted = window.location.protocol === "http:" || window.location.protocol === "https:";

async function hydrateFromBackend() {
  if (!isHttpHosted) return;

  try {
    const response = await fetch("/api/storefront", { headers: { Accept: "application/json" } });
    if (!response.ok) return;

    const data = await response.json();
    if (data.config) {
      Object.assign(SHOP_CONFIG, data.config);
      hydrateShopConfig();
    }
    if (Array.isArray(data.categories) && data.categories.length) {
      CATEGORIES.splice(0, CATEGORIES.length, ...data.categories);
    }
    if (Array.isArray(data.products)) {
      PRODUCTS.splice(0, PRODUCTS.length, ...data.products);
    }
    renderCategories();
    renderFilterChips();
    renderProducts();
    if (Array.isArray(data.reviews) && data.reviews.length) {
      renderReviews(data.reviews);
    }
  } catch {
    // Graceful fallback to embedded static catalogue when backend is unreachable
  }
}

function setStatusMessage(el, text, type = "") {
  if (!el) return;
  el.textContent = text;
  el.classList.remove("is-success", "is-error");
  if (type === "success") el.classList.add("is-success");
  if (type === "error") el.classList.add("is-error");
}

function initEnquiryForm() {
  if (!elements.enquiryForm) return;

  const promoFormBtn = document.getElementById("promo-form-btn");
  if (promoFormBtn) {
    promoFormBtn.addEventListener("click", () => {
      const interestSelect = document.getElementById("enq-interest");
      if (interestSelect) interestSelect.value = "New Home Styling Plan";
    });
  }

  elements.enquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(elements.enquiryForm);
    const payload = {
      name: String(formData.get("name") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      area: String(formData.get("area") || "").trim(),
      interest: String(formData.get("interest") || "").trim(),
      message: String(formData.get("message") || "").trim(),
    };

    if (payload.name.length < 2) {
      setStatusMessage(elements.enqStatus, "Please enter your name.", "error");
      return;
    }
    if (payload.phone.replace(/\D/g, "").length < 10) {
      setStatusMessage(elements.enqStatus, "Please enter a valid 10-digit phone number.", "error");
      return;
    }
    if (payload.message.length < 5) {
      setStatusMessage(elements.enqStatus, "Please add a brief note about your room or enquiry.", "error");
      return;
    }

    const waSummary = `Namaste ${SHOP_CONFIG.name}! Name: ${payload.name} (${payload.phone}), Area: ${payload.area || "Rayagada"}, Interest: ${payload.interest}. Note: ${payload.message}`;
    const waUrl = buildWhatsAppUrl(waSummary);

    if (!isHttpHosted) {
      setStatusMessage(
        elements.enqStatus,
        "Backend server offline — opening your enquiry in WhatsApp instead.",
        "success"
      );
      window.open(waUrl, "_blank", "noopener,noreferrer");
      return;
    }

    elements.enqSubmitBtn.disabled = true;
    setStatusMessage(elements.enqStatus, "Saving your enquiry...");

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not submit enquiry.");
      }

      elements.enquiryForm.reset();
      elements.enqStatus.classList.remove("is-error");
      elements.enqStatus.classList.add("is-success");
      elements.enqStatus.innerHTML = `Enquiry saved (Ref: ${escapeHtml(result.enquiry.id)}). <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">Continue on WhatsApp</a>`;
    } catch (err) {
      setStatusMessage(elements.enqStatus, err.message || "Submission failed.", "error");
    } finally {
      elements.enqSubmitBtn.disabled = false;
    }
  });
}

function initReviewModal() {
  if (!elements.reviewModal || !elements.openReviewModalBtn) return;

  const openModal = () => {
    elements.reviewModal.hidden = false;
    setStatusMessage(elements.revStatus, "");
    document.getElementById("rev-author")?.focus();
  };

  const closeModal = () => {
    elements.reviewModal.hidden = true;
    elements.openReviewModalBtn.focus();
  };

  elements.openReviewModalBtn.addEventListener("click", openModal);
  elements.closeReviewModalBtn?.addEventListener("click", closeModal);

  elements.reviewModal.addEventListener("click", (event) => {
    if (event.target === elements.reviewModal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !elements.reviewModal.hidden) {
      closeModal();
    }
  });

  elements.reviewForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(elements.reviewForm);
    const payload = {
      author: String(formData.get("author") || "").trim(),
      location: String(formData.get("location") || "").trim(),
      rating: Number(formData.get("rating") || 5),
      quote: String(formData.get("quote") || "").trim(),
    };

    if (!isHttpHosted) {
      setStatusMessage(
        elements.revStatus,
        "Run the backend server (node server.js) to submit customer reviews.",
        "error"
      );
      return;
    }

    elements.revSubmitBtn.disabled = true;
    setStatusMessage(elements.revStatus, "Submitting review...");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not submit review.");
      }

      elements.reviewForm.reset();
      setStatusMessage(
        elements.revStatus,
        result.message || "Thank you! Your review is awaiting showroom approval.",
        "success"
      );
    } catch (err) {
      setStatusMessage(elements.revStatus, err.message || "Could not submit review.", "error");
    } finally {
      elements.revSubmitBtn.disabled = false;
    }
  });
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  hydrateShopConfig();
  renderCategories();
  renderFilterChips();
  renderProducts();
  initSearchAndFilters();
  initMobileMenu();
  initScrollReveal();
  initEnquiryForm();
  initReviewModal();
  hydrateFromBackend();
});
