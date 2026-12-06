/* The Bakery Shop — Sales Dashboard logic (calculations follow spec.md §6.3). */
(function () {
  "use strict";

  const D = window.BakeryData;
  const DAY = 86400000;
  const HOUR = 3600000;
  const HOURS = [];
  for (let h = D.OPEN_HOUR; h < D.CLOSE_HOUR; h++) HOURS.push(h);
  const CATEGORY_ICON = { Bread: "bread", Pastries: "croissant", Cakes: "cake", Drinks: "cup", Other: "cookie" };
  const css = getComputedStyle(document.documentElement);
  const COLOR = {
    current: css.getPropertyValue("--chart-current").trim(),
    previous: css.getPropertyValue("--chart-previous").trim(),
    highlight: css.getPropertyValue("--chart-highlight").trim(),
    grid: css.getPropertyValue("--grid").trim(),
    surface: "#FFFFFF"
  };

  const state = {
    period: "today",
    view: "home",
    from: null,
    to: null,
    hourlyAsTable: false,
    largeText: localStorage.getItem("largeText") === "1",
    lastRefresh: Date.now()
  };

  // ---------- helpers ----------
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (name, cls = "icon") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const money = (n, decimals) => {
    const d = decimals != null ? decimals : (Math.abs(n) < 100 ? 2 : 0);
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  };
  const num = (n) => Math.round(n).toLocaleString("en-US");
  const sod = (ts) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const addDays = (ts, n) => { const d = new Date(ts); d.setDate(d.getDate() + n); return d.getTime(); };
  const hourLabel = (h) => (h % 12 === 0 ? 12 : h % 12) + (h < 12 ? "am" : "pm");
  const dateLabel = (ts, opts) => new Date(ts).toLocaleDateString("en-US", opts || { weekday: "short", month: "short", day: "numeric" });
  const toInputDate = (ts) => { const d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const fromInputDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).getTime(); };

  // ---------- data access ----------
  function salesIn(start, end) {
    const now = Date.now();
    const stop = Math.min(end, now);
    // binary search for first sale >= start
    let lo = 0, hi = D.sales.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (D.sales[mid].timestamp < start) lo = mid + 1; else hi = mid; }
    const out = [];
    for (let i = lo; i < D.sales.length && D.sales[i].timestamp < stop; i++) out.push(D.sales[i]);
    return out;
  }

  function stats(sales) {
    let revenue = 0, items = 0;
    for (const s of sales) { revenue += s.total; for (const it of s.items) items += it.qty; }
    const orders = sales.length;
    return { revenue, orders, items, aov: orders ? revenue / orders : 0 };
  }

  const change = (cur, prev) => (prev ? ((cur - prev) / prev) * 100 : null);

  function getRange() {
    const now = Date.now();
    const today = sod(now);
    let start, end, days, label, prevLabel;
    switch (state.period) {
      case "week":
        start = addDays(today, -6); end = now; days = 7; label = "Last 7 days"; prevLabel = "Previous 7 days"; break;
      case "month":
        start = addDays(today, -29); end = now; days = 30; label = "Last 30 days"; prevLabel = "Previous 30 days"; break;
      case "custom": {
        const f = state.from != null ? state.from : addDays(today, -6);
        const t = state.to != null ? state.to : today;
        start = Math.min(f, t); const last = Math.max(f, t);
        end = Math.min(addDays(last, 1), now);
        days = Math.round((addDays(last, 1) - start) / DAY);
        label = dateLabel(start, { month: "short", day: "numeric" }) + " – " + dateLabel(last, { month: "short", day: "numeric" });
        prevLabel = "Previous " + days + (days === 1 ? " day" : " days");
        break;
      }
      default:
        start = today; end = now; days = 1; label = "Today"; prevLabel = "Yesterday";
    }
    // Previous equal-length period: same span shifted back by `days`.
    // e.g. Today until 10:42 is compared with yesterday until 10:42.
    const prevStart = addDays(start, -days);
    const prevEnd = Math.min(prevStart + (end - start), start);
    return { start, end, days, label, prevLabel, prevStart, prevEnd };
  }

  // ---------- KPI tiles ----------
  function renderKpis(el, cur, prev, range) {
    const tiles = [
      { key: "revenue", label: "Revenue", icon: "coins", fmt: (v) => money(v, 0) },
      { key: "orders", label: "Orders", icon: "receipt", fmt: num },
      { key: "items", label: "Items sold", icon: "basket", fmt: num },
      { key: "aov", label: "Avg order", icon: "bag", fmt: (v) => money(v, 2) }
    ];
    el.innerHTML = tiles.map((t) => {
      const c = change(cur[t.key], prev[t.key]);
      let trend;
      if (c == null) trend = `<span class="trend flat">— <small>no ${esc(range.prevLabel.toLowerCase())} data</small></span>`;
      else {
        const dir = Math.abs(c) < 0.5 ? "flat" : c > 0 ? "up" : "down";
        const word = dir === "up" ? "Up" : dir === "down" ? "Down" : "Level";
        trend = `<span class="trend ${dir}">${dir === "flat" ? "" : icon(dir)}<span class="sr-only">${word} </span>${Math.abs(c).toFixed(0)}% <small>vs ${esc(range.prevLabel.toLowerCase())}</small></span>`;
      }
      return `<button class="card kpi" data-goto="reports" aria-label="${t.label} ${t.fmt(cur[t.key])}. Open report">
        <span class="kpi-icon">${icon(t.icon, "icon icon-lg")}</span>
        <span class="kpi-label">${t.label}</span>
        <span class="kpi-value">${t.fmt(cur[t.key])}</span>
        ${trend}
      </button>`;
    }).join("");
  }

  // ---------- Hourly chart ----------
  function hourly(sales, days) {
    const rev = {}, ord = {};
    HOURS.forEach((h) => { rev[h] = 0; ord[h] = 0; });
    for (const s of sales) {
      const h = new Date(s.timestamp).getHours();
      if (h in rev) { rev[h] += s.total; ord[h] += 1; }
    }
    return HOURS.map((h) => ({ hour: h, revenue: rev[h] / days, orders: ord[h] / days }));
  }

  // Axis top that splits into 4 round steps (e.g. 200 -> 0, 50, 100, 150, 200).
  function niceMax(v) {
    if (v <= 0) return 4;
    const raw = v / 4;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= raw) return m * p * 4;
    return 40 * p;
  }

  function barPath(x, y, w, h, r) {
    // Rounded top corners only; flat on the baseline.
    r = Math.min(r, w / 2, h);
    if (h <= 0) return "";
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  }

  function renderHourly(cur, prev, range) {
    const isToday = state.period === "today";
    const nowHour = new Date().getHours();
    const curData = hourly(cur, range.days);
    const prevData = hourly(prev, range.days);
    const multi = range.days > 1;

    $("#hourlyTitle").textContent = multi ? "Average sales by hour" : "Sales by hour";
    $("#hourlySub").textContent = multi ? "Average revenue per day in each hour" : "Revenue in each hour";
    $("#hourlyLegend").innerHTML =
      `<li><span class="swatch" style="background:${COLOR.current}"></span>${esc(range.label)}</li>` +
      (isToday ? `<li><span class="swatch" style="background:${COLOR.highlight}"></span>Current hour</li>` : "") +
      `<li><span class="swatch line" style="background:${COLOR.previous}"></span>${esc(range.prevLabel)}</li>`;

    // Table view (same data)
    $("#hourlyTable").innerHTML = `<table><thead><tr><th>Hour</th><th>${esc(range.label)}</th><th>Orders</th><th>${esc(range.prevLabel)}</th></tr></thead><tbody>` +
      curData.map((d, i) => `<tr><td>${hourLabel(d.hour)}</td><td>${money(d.revenue, 0)}</td><td>${d.orders.toFixed(multi ? 1 : 0)}</td><td>${money(prevData[i].revenue, 0)}</td></tr>`).join("") +
      `</tbody></table>`;
    $("#hourlyTable").hidden = !state.hourlyAsTable;
    $("#hourlyChart").hidden = state.hourlyAsTable;
    $("#hourlyLegend").hidden = state.hourlyAsTable;

    const box = $("#hourlyChart");
    const band = 32; // keeps every bar >= 24 px wide; scrolls sideways on narrow screens
    const m = { l: 44, r: 8, t: 14, b: 28 };
    const W = Math.max(box.clientWidth || 320, m.l + m.r + band * HOURS.length);
    const H = 230;
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const bw = pw / HOURS.length;
    const max = niceMax(Math.max(...curData.map((d) => d.revenue), ...prevData.map((d) => d.revenue)) * 1.08);
    const y = (v) => m.t + ph - (v / max) * ph;

    let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc($("#hourlyTitle").textContent)}, ${esc(range.label)} compared with ${esc(range.prevLabel)}">`;
    for (let i = 0; i <= 4; i++) {
      const v = (max / 4) * i, yy = y(v);
      svg += `<line x1="${m.l}" x2="${W - m.r}" y1="${yy}" y2="${yy}" stroke="${COLOR.grid}" stroke-width="1"/>`;
      svg += `<text x="${m.l - 6}" y="${yy + 4}" text-anchor="end">${money(v, 0)}</text>`;
    }
    curData.forEach((d, i) => {
      const x = m.l + i * bw;
      const future = isToday && d.hour > nowHour;
      if (!future) {
        const color = isToday && d.hour === nowHour ? COLOR.highlight : COLOR.current;
        // 2px surface gap between neighbouring bars comes from the inset.
        const inset = Math.max(2, bw * 0.14);
        svg += `<path d="${barPath(x + inset, y(d.revenue), bw - inset * 2, y(0) - y(d.revenue), 4)}" fill="${color}"/>`;
      }
      if (i % (bw < 40 ? 2 : 1) === 0 || i === curData.length - 1)
        svg += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle">${hourLabel(d.hour)}</text>`;
    });
    // Previous period line with ringed markers
    const pts = prevData.map((d, i) => [m.l + i * bw + bw / 2, y(d.revenue)]);
    svg += `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${COLOR.previous}" stroke-width="2" stroke-linejoin="round"/>`;
    pts.forEach((p) => { svg += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${COLOR.previous}" stroke="${COLOR.surface}" stroke-width="2"/>`; });
    // Hit targets: the full column
    curData.forEach((d, i) => {
      svg += `<rect class="hit" data-i="${i}" x="${m.l + i * bw}" y="${m.t}" width="${bw}" height="${ph}" tabindex="0" role="button" aria-label="${hourLabel(d.hour)}: ${money(d.revenue, 0)}"/>`;
    });
    svg += `</svg><div class="tooltip" hidden></div>`;
    box.innerHTML = svg;

    const tip = box.querySelector(".tooltip");
    const show = (rect) => {
      const i = +rect.dataset.i, d = curData[i], p = prevData[i];
      const future = isToday && d.hour > nowHour;
      tip.innerHTML = `<strong>${hourLabel(d.hour)} – ${hourLabel(d.hour + 1)}</strong><br>` +
        `<span class="swatch" style="background:${COLOR.current}"></span>${esc(range.label)}: ${future ? "not yet" : money(d.revenue, 0) + " · " + d.orders.toFixed(multi ? 1 : 0) + " orders"}<br>` +
        `<span class="swatch line" style="background:${COLOR.previous}"></span>${esc(range.prevLabel)}: ${money(p.revenue, 0)}`;
      tip.hidden = false;
      const x = m.l + i * bw + bw / 2;
      const tw = tip.offsetWidth;
      let left = x - tw / 2;
      left = Math.max(box.scrollLeft + 4, Math.min(left, box.scrollLeft + box.clientWidth - tw - 4));
      tip.style.left = left + "px";
      tip.style.top = "4px";
    };
    box.querySelectorAll(".hit").forEach((r) => {
      r.addEventListener("pointerenter", () => show(r));
      r.addEventListener("click", () => show(r));
      r.addEventListener("focus", () => show(r));
      r.addEventListener("blur", () => { tip.hidden = true; });
    });
    box.addEventListener("pointerleave", () => { tip.hidden = true; });
  }

  // ---------- Categories ----------
  function renderCategories(sales) {
    const totals = {};
    D.CATEGORIES.forEach((c) => { totals[c] = 0; });
    for (const s of sales) for (const it of s.items) totals[it.category] += it.qty * it.unitPrice;
    const rows = D.CATEGORIES.map((c) => ({ c, v: totals[c] })).sort((a, b) => b.v - a.v);
    const max = Math.max(1, ...rows.map((r) => r.v));
    $("#categories").innerHTML = rows.map((r) => `<li class="cat-row">
        ${icon(CATEGORY_ICON[r.c])}
        <div>
          <div class="cat-top"><span>${r.c}</span><span>${money(r.v, 0)}</span></div>
          <div class="cat-track"><div class="cat-bar" style="width:${(r.v / max) * 100}%"></div></div>
        </div>
      </li>`).join("");
  }

  // ---------- Top sellers ----------
  function productTotals(sales) {
    const map = {};
    for (const s of sales) for (const it of s.items) {
      const t = map[it.productId] || (map[it.productId] = { qty: 0, revenue: 0 });
      t.qty += it.qty; t.revenue += it.qty * it.unitPrice;
    }
    return map;
  }

  function renderTopSellers(sales) {
    const totals = productTotals(sales);
    const top = D.PRODUCTS.map((p) => ({ p, ...(totals[p.id] || { qty: 0, revenue: 0 }) }))
      .filter((r) => r.qty > 0)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
    $("#topSellers").innerHTML = top.length ? top.map((r, i) => `<li>
        <button class="row-btn" data-product="${r.p.id}" aria-label="${esc(r.p.name)}: ${r.qty} sold, ${money(r.revenue, 0)}. Show trend">
          <span class="prod-icon">${icon(r.p.icon)}</span>
          <span class="row-main"><span class="name"><span class="rank">${i + 1}</span>${esc(r.p.name)}</span><span class="meta">${r.qty} sold</span></span>
          <span class="row-value">${money(r.revenue, 0)}</span>
        </button></li>`).join("") : `<li class="empty">No sales yet in this period.</li>`;
  }

  // ---------- Stock alerts ----------
  const stockStatus = (p) => (p.stock <= 0 ? "out" : p.stock <= p.lowStockThreshold ? "low" : "ok");

  function renderAlerts() {
    const list = D.PRODUCTS.filter((p) => stockStatus(p) !== "ok")
      .sort((a, b) => a.stock - b.stock);
    const badge = $("#bellBadge");
    badge.hidden = list.length === 0;
    badge.textContent = list.length;
    $("#bellBtn").setAttribute("aria-label", `Stock alerts: ${list.length}`);
    $("#alerts").innerHTML = list.length ? list.map((p) => {
      const out = stockStatus(p) === "out";
      return `<div class="alert ${out ? "sold-out" : ""}">
        ${icon(out ? "x-circle" : "alert", "icon icon-lg")}
        <div>
          <div class="status">${out ? "Sold out" : "Low stock"}</div>
          <div class="name">${esc(p.name)}</div>
          <div class="note">${out ? "None left" : p.stock + " left (alert at " + p.lowStockThreshold + ")"}</div>
        </div>
        <button class="btn-primary" data-restock="${p.id}">${icon("plus")}Restock</button>
      </div>`;
    }).join("") : `<p class="empty">${icon("check")} Everything is in stock.</p>`;
  }

  function restock(id) {
    const p = D.PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    p.stock = p.lowStockThreshold * 3;
    toast(`${p.name} restocked (${p.stock} in stock)`);
    render();
  }

  // ---------- Reports ----------
  function renderReports(cur, prev, range) {
    renderKpis($("#reportKpis"), stats(cur), stats(prev), range);
    $("#reportSub").textContent = range.label;
    const rows = [];
    for (let d = sod(range.start); d < range.end; d = addDays(d, 1)) {
      const s = stats(salesIn(d, addDays(d, 1)));
      rows.push({ d, ...s });
    }
    rows.reverse();
    const t = stats(cur);
    $("#dailyTable").innerHTML = `<table><thead><tr><th>Date</th><th>Orders</th><th>Items</th><th>Revenue</th></tr></thead><tbody>` +
      rows.map((r) => `<tr><td>${dateLabel(r.d)}</td><td>${num(r.orders)}</td><td>${num(r.items)}</td><td>${money(r.revenue, 0)}</td></tr>`).join("") +
      `</tbody><tfoot><tr><td>Total</td><td>${num(t.orders)}</td><td>${num(t.items)}</td><td>${money(t.revenue, 0)}</td></tr></tfoot></table>`;
  }

  // ---------- Products ----------
  function renderProducts() {
    const label = { ok: "In stock", low: "Low stock", out: "Sold out" };
    const ic = { ok: "check", low: "alert", out: "x-circle" };
    $("#productList").innerHTML = D.PRODUCTS.map((p) => {
      const st = stockStatus(p);
      return `<li><button class="row-btn" data-product="${p.id}" aria-label="${esc(p.name)}, ${label[st]}, ${p.stock} in stock. Show trend">
        <span class="prod-icon">${icon(p.icon)}</span>
        <span class="row-main"><span class="name">${esc(p.name)}</span><span class="meta">${p.category} · ${money(p.price, 2)}</span></span>
        <span class="row-value"><span class="pill ${st}">${icon(ic[st])}${label[st]}</span><small>${p.stock} in stock</small></span>
      </button></li>`;
    }).join("");
  }

  // ---------- Product trend sheet ----------
  function openProduct(id) {
    const p = D.PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    const today = sod(Date.now());
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const d = addDays(today, -i);
      let qty = 0;
      for (const s of salesIn(d, addDays(d, 1))) for (const it of s.items) if (it.productId === id) qty += it.qty;
      days.push({ d, qty });
    }
    const total = days.reduce((s, x) => s + x.qty, 0);
    $("#sheetTitle").textContent = p.name;
    $("#sheetSub").textContent = `Units sold per day, last 14 days · ${total} in total`;

    const box = $("#sheetChart");
    const m = { l: 36, r: 16, t: 22, b: 28 };
    const W = Math.max(box.clientWidth || 320, m.l + m.r + 30 * days.length), H = 200;
    const pw = W - m.l - m.r, ph = H - m.t - m.b, bw = pw / days.length;
    const max = niceMax(Math.max(1, ...days.map((x) => x.qty)) * 1.1);
    const y = (v) => m.t + ph - (v / max) * ph;
    let svg = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(p.name)} units sold per day">`;
    for (let i = 0; i <= 4; i++) {
      const v = (max / 4) * i;
      svg += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${COLOR.grid}"/><text x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`;
    }
    days.forEach((x, i) => {
      const inset = Math.max(2, bw * 0.14), bx = m.l + i * bw;
      const last = i === days.length - 1;
      svg += `<path d="${barPath(bx + inset, y(x.qty), bw - inset * 2, y(0) - y(x.qty), 4)}" fill="${last ? COLOR.highlight : COLOR.current}"><title>${dateLabel(x.d)}: ${x.qty}</title></path>`;
      if (last) svg += `<text x="${bx + bw / 2}" y="${y(x.qty) - 6}" text-anchor="middle" style="fill:#2A1A10;font-weight:700">${x.qty}</text>`;
      if (i % 2 === 1 || last) svg += `<text x="${bx + bw / 2}" y="${H - 8}" text-anchor="middle">${new Date(x.d).getDate()}</text>`;
    });
    svg += `</svg>`;
    $("#sheet").hidden = false;
    box.innerHTML = svg;
    $("#sheetClose").focus();
  }
  function closeSheet() { $("#sheet").hidden = true; }

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2500);
  }

  // ---------- Render ----------
  function render() {
    const range = getRange();
    const cur = salesIn(range.start, range.end);
    const prev = salesIn(range.prevStart, range.prevEnd);

    document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.period === state.period)));
    $("#customRange").hidden = state.period !== "custom";
    $("#periodBar").hidden = !(state.view === "home" || state.view === "reports");
    document.querySelectorAll(".nav-item").forEach((n) => {
      if (n.dataset.view === state.view) n.setAttribute("aria-current", "page"); else n.removeAttribute("aria-current");
    });
    document.querySelectorAll(".view").forEach((v) => { v.hidden = v.id !== "view-" + state.view; });

    renderAlerts();
    if (state.view === "home") {
      renderKpis($("#kpis"), stats(cur), stats(prev), range);
      // The hourly line shows the whole previous period, including hours still to come today.
      renderHourly(cur, salesIn(range.prevStart, addDays(range.prevStart, range.days)), range);
      renderCategories(cur);
      renderTopSellers(cur);
    } else if (state.view === "reports") {
      renderReports(cur, prev, range);
    } else if (state.view === "products") {
      renderProducts();
    }
    $("#updated").textContent = "Updated " + new Date(state.lastRefresh).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }

  function refresh(showToast) {
    state.lastRefresh = Date.now();
    render();
    if (showToast) toast("Data refreshed");
  }

  // ---------- Events ----------
  document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
    state.period = c.dataset.period;
    if (state.period === "custom" && state.from == null) {
      const today = sod(Date.now());
      state.from = addDays(today, -6); state.to = today;
      $("#fromDate").value = toInputDate(state.from);
      $("#toDate").value = toInputDate(state.to);
    }
    render();
  }));
  const minDate = toInputDate(D.sales.length ? D.sales[0].timestamp : Date.now());
  const maxDate = toInputDate(Date.now());
  ["#fromDate", "#toDate"].forEach((sel) => {
    const inp = $(sel);
    inp.min = minDate; inp.max = maxDate;
    inp.addEventListener("change", () => {
      if ($("#fromDate").value) state.from = fromInputDate($("#fromDate").value);
      if ($("#toDate").value) state.to = fromInputDate($("#toDate").value);
      render();
    });
  });

  document.querySelectorAll(".nav-item").forEach((n) => n.addEventListener("click", () => {
    state.view = n.dataset.view; render(); window.scrollTo(0, 0);
  }));

  document.addEventListener("click", (e) => {
    const r = e.target.closest("[data-restock]");
    if (r) return restock(r.dataset.restock);
    const p = e.target.closest("[data-product]");
    if (p) return openProduct(p.dataset.product);
    const g = e.target.closest("[data-goto]");
    if (g) { state.view = g.dataset.goto; render(); window.scrollTo(0, 0); }
  });

  $("#hourlyToggle").addEventListener("click", () => {
    state.hourlyAsTable = !state.hourlyAsTable;
    $("#hourlyToggle").setAttribute("aria-pressed", String(state.hourlyAsTable));
    $("#hourlyToggle span").textContent = state.hourlyAsTable ? "Chart" : "Table";
    $("#hourlyToggle use").setAttribute("href", state.hourlyAsTable ? "#i-chart" : "#i-table");
    render();
  });

  $("#bellBtn").addEventListener("click", () => {
    if (state.view !== "home") { state.view = "home"; render(); }
    $("#alertsCard").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#refreshBtn").addEventListener("click", () => refresh(true));

  $("#sheetClose").addEventListener("click", closeSheet);
  $("#sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") closeSheet(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

  const applyLargeText = () => {
    document.documentElement.classList.toggle("large-text", state.largeText);
    $("#largeTextSwitch").setAttribute("aria-checked", String(state.largeText));
  };
  $("#largeTextSwitch").addEventListener("click", () => {
    state.largeText = !state.largeText;
    localStorage.setItem("largeText", state.largeText ? "1" : "0");
    applyLargeText(); render();
  });

  // Pull to refresh (touch devices)
  let pullStart = null;
  window.addEventListener("touchstart", (e) => { pullStart = window.scrollY === 0 ? e.touches[0].clientY : null; }, { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (pullStart == null) return;
    $("#ptr").classList.toggle("show", e.touches[0].clientY - pullStart > 80);
  }, { passive: true });
  window.addEventListener("touchend", () => {
    if ($("#ptr").classList.contains("show")) {
      setTimeout(() => { $("#ptr").classList.remove("show"); refresh(true); }, 500);
    }
    pullStart = null;
  });

  let resizeTimer;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(render, 150); });

  // Auto refresh every 60 seconds (spec §6.3)
  setInterval(() => refresh(false), 60000);

  $("#dataNote").textContent = D.isSample
    ? "Showing sample data. Connect the point-of-sale system to see real sales."
    : "";

  applyLargeText();
  render();

  // Splash screen
  setTimeout(() => {
    const s = $("#splash");
    s.classList.add("hide");
    setTimeout(() => s.remove(), 450);
  }, 900);
})();
