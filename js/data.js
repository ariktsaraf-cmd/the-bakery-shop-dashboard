/*
 * SAMPLE DATA — generated, not real sales.
 * Replace window.BakeryData with data from the point-of-sale system.
 * The record shapes match spec.md §6.
 */
(function () {
  "use strict";

  const OPEN_HOUR = 7;   // first trading hour (07:00)
  const CLOSE_HOUR = 19; // closing time (19:00)
  const DAY = 24 * 60 * 60 * 1000;
  const HOUR = 60 * 60 * 1000;
  const DAYS_OF_HISTORY = 75;

  const CATEGORIES = ["Bread", "Pastries", "Cakes", "Drinks", "Other"];

  const PRODUCTS = [
    { id: "P-001", name: "Baguette",          category: "Bread",    price: 3.0, stock: 22, lowStockThreshold: 8,  icon: "bread",     weight: 9 },
    { id: "P-002", name: "Sourdough loaf",    category: "Bread",    price: 6.5, stock: 4,  lowStockThreshold: 6,  icon: "bread",     weight: 5 },
    { id: "P-003", name: "Challah",           category: "Bread",    price: 7.0, stock: 12, lowStockThreshold: 5,  icon: "bread",     weight: 4 },
    { id: "P-004", name: "Croissant",         category: "Pastries", price: 3.0, stock: 8,  lowStockThreshold: 10, icon: "croissant", weight: 10 },
    { id: "P-005", name: "Pain au chocolat",  category: "Pastries", price: 3.5, stock: 15, lowStockThreshold: 8,  icon: "croissant", weight: 6 },
    { id: "P-006", name: "Cinnamon roll",     category: "Pastries", price: 4.0, stock: 0,  lowStockThreshold: 6,  icon: "croissant", weight: 5 },
    { id: "P-007", name: "Cheesecake slice",  category: "Cakes",    price: 8.0, stock: 5,  lowStockThreshold: 4,  icon: "cake",      weight: 3 },
    { id: "P-008", name: "Chocolate cake slice", category: "Cakes", price: 7.5, stock: 6,  lowStockThreshold: 4,  icon: "cake",      weight: 3 },
    { id: "P-009", name: "Coffee",            category: "Drinks",   price: 3.5, stock: 80, lowStockThreshold: 20, icon: "cup",       weight: 9 },
    { id: "P-010", name: "Orange juice",      category: "Drinks",   price: 4.0, stock: 18, lowStockThreshold: 8,  icon: "cup",       weight: 4 },
    { id: "P-011", name: "Cookie",            category: "Other",    price: 2.0, stock: 30, lowStockThreshold: 12, icon: "cookie",    weight: 6 }
  ];

  // Relative busyness of each trading hour and each weekday (Sun..Sat).
  const HOUR_CURVE = { 7: 1.4, 8: 1.8, 9: 1.3, 10: 0.9, 11: 0.8, 12: 1.1, 13: 1.0, 14: 0.7, 15: 0.8, 16: 1.0, 17: 1.2, 18: 0.8 };
  const WEEKDAY = [1.1, 0.9, 0.9, 1.0, 1.1, 1.4, 1.2];
  const BASE_ORDERS_PER_HOUR = 11;

  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function startOfDay(ts) {
    const d = new Date(ts);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  const totalWeight = PRODUCTS.reduce((s, p) => s + p.weight, 0);
  function pickProduct(rng) {
    let r = rng() * totalWeight;
    for (const p of PRODUCTS) {
      r -= p.weight;
      if (r <= 0) return p;
    }
    return PRODUCTS[PRODUCTS.length - 1];
  }

  // Each day is seeded by its date, so a day's sales are the same on every load.
  // Today's sales are generated for the whole day; the app only counts those up to "now",
  // so the numbers grow as the day goes on (and on each refresh).
  function generateSales() {
    const sales = [];
    let seq = 10000;
    const today = startOfDay(Date.now());
    for (let d = DAYS_OF_HISTORY - 1; d >= 0; d--) {
      const dayStart = startOfDay(today - d * DAY + 2 * HOUR); // +2h guards against DST shifts
      const date = new Date(dayStart);
      const rng = mulberry32(date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate());
      const wd = WEEKDAY[date.getDay()];
      for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) {
        const n = Math.round(BASE_ORDERS_PER_HOUR * HOUR_CURVE[h] * wd * (0.75 + rng() * 0.5));
        for (let i = 0; i < n; i++) {
          const lines = 1 + (rng() < 0.45 ? 1 : 0) + (rng() < 0.15 ? 1 : 0);
          const items = [];
          for (let l = 0; l < lines; l++) {
            const p = pickProduct(rng);
            const qty = 1 + (rng() < 0.25 ? 1 : 0) + (rng() < 0.06 ? 2 : 0);
            const existing = items.find((it) => it.productId === p.id);
            if (existing) existing.qty += qty;
            else items.push({ productId: p.id, name: p.name, category: p.category, qty, unitPrice: p.price });
          }
          const total = Math.round(items.reduce((s, it) => s + it.qty * it.unitPrice, 0) * 100) / 100;
          sales.push({
            id: "S-" + seq++,
            timestamp: dayStart + h * HOUR + Math.floor(rng() * HOUR),
            items,
            total,
            paymentMethod: rng() < 0.7 ? "card" : "cash"
          });
        }
      }
    }
    sales.sort((a, b) => a.timestamp - b.timestamp);
    return sales;
  }

  window.BakeryData = {
    isSample: true,
    OPEN_HOUR,
    CLOSE_HOUR,
    CATEGORIES,
    PRODUCTS: PRODUCTS.map((p) => ({ ...p })),
    sales: generateSales()
  };
})();
