"use strict";

/**
 * Default seed data for Aangan Home (Rayagada, Odisha).
 * Used to initialize the JSON store in /data on first run.
 */

const DEFAULT_CONFIG = {
  name: "Aangan Home",
  tagline: "Handcrafted warmth for thoughtful Indian homes",
  phoneDisplay: "+91 94370 00000",
  phoneHref: "tel:+919437000000",
  whatsappNumber: "919437000000",
  address: "Main Road, Near Gandhi Chowk, Rayagada, Odisha 765001",
  hoursWeekday: "Monday – Saturday: 10:00 AM – 8:30 PM",
  hoursSunday: "Sunday: 11:00 AM – 7:00 PM",
  city: "Rayagada, Odisha",
  adminPin: "rayagada2026",
};

const DEFAULT_CATEGORIES = [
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

const DEFAULT_PRODUCTS = [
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

const DEFAULT_REVIEWS = [
  {
    id: "rev-1",
    author: "Ananya & Rohit Mishra",
    location: "Sai Priya Nagar, Rayagada",
    rating: 5,
    quote:
      "We furnished our entire drawing room after our Griha Pravesh without having to travel to Bhubaneswar. Their brass table lamp and walnut mirror completely transformed our entrance.",
    status: "approved",
    createdAt: "2026-10-14T10:30:00.000Z",
  },
  {
    id: "rev-2",
    author: "Priyadarshini Patnaik",
    location: "New Colony, Rayagada",
    rating: 5,
    quote:
      "Calm store, zero pushiness, and genuinely tasteful pieces. I sent a photo of my dining wall on WhatsApp and they helped pick the exact clock size and ceramic vase pair.",
    status: "approved",
    createdAt: "2026-11-02T14:15:00.000Z",
  },
  {
    id: "rev-3",
    author: "Siddharth Mohanty",
    location: "J.K. Pur, Rayagada",
    rating: 5,
    quote:
      "My go-to place in town for wedding and housewarming gifts. Everything feels substantial and gift-ready, and local delivery to J.K. Pur arrived the very same evening.",
    status: "approved",
    createdAt: "2026-11-28T17:45:00.000Z",
  },
];

module.exports = {
  DEFAULT_CONFIG,
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
};
