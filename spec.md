# The Bakery Shop — Sales Dashboard Specification

> *Fresh & Delicious · Est. 2022*

## 1. Purpose

A single-page dashboard that lets the owner and staff see today's sales at a glance, mostly on a phone behind the counter. It must be fast to read, easy to tap with flour-covered fingers, and look like the bakery's brand.

## 2. Hard requirements

| # | Requirement | How it is met |
|---|-------------|---------------|
| R1 | **Mobile friendly** | Mobile-first layout (designed at 360 px wide and scaled up), no horizontal scrolling, works in portrait and landscape, bottom navigation within thumb reach. |
| R2 | **Large buttons and icons** | Every tap target is at least **72 × 72 px** (primary buttons 84 px tall). Icons are at least **32 px** (40 px in the header and nav, 48 px in KPI tiles). At least 12 px between tap targets. |
| R3 | **Use the logo and complementary colors** | The bakery logo appears in the header and on the splash/login screen. The whole palette comes from the logo's main color plus colors that complement it (see §4). |

## 3. Brand assets

### 3.1 Logo

- **Logo:** "The Bakery Shop" round badge. A golden croissant sits above the script word "Bakery", with "The" and "Shop" in a dark serif. Two brown rings surround it, with the curved texts "FRESH & DELICIOUS" and "EST. 2022".
- **File:** `assets/logo.png` (the supplied logo, at least 512 px wide). Add a transparent-background version as `assets/logo.svg` if one is available (e.g. from the Canva brand kit `kAGmlY3Crxw`).
- **Variants:**
  - *Full badge*: splash/login screen and the About page.
  - *Compact mark*: the croissant alone (cropped from the logo) for the favicon, the home-screen icon and the header on very narrow screens.
- **Usage:**
  - Header: full badge at 48 px tall on a white circle on the left, "The Bakery Shop" next to it. On screens narrower than 360 px, use the croissant mark.
  - Splash/login screen: full badge centered, 200 px tall, on `--surface`, with the tagline "Fresh & Delicious" under it.
  - Favicon / home-screen icon: square crop of the logo (`assets/icon-192.png`, `assets/icon-512.png`).
  - Keep clear space around the logo of at least ¼ of its height. Never stretch it or recolor it. The logo has a white background, so always place it on white or `--surface` (inside a white circle in the brown header).

### 3.2 Color palette

Colors are taken from the logo (main colors) and complemented by a muted blue-teal, the complementary color of the logo's caramel orange. They are defined as CSS custom properties.

| Token | Value | Where it comes from in the logo | Role |
|-------|-------|---------------------------------|------|
| `--brand-chocolate` | `#5A3414` | Dark brown of the inner ring and the "Bakery" script | Header, primary buttons, active nav, headings |
| `--brand-chocolate-dark` | `#3B2210` | Darkest shade of the script lettering | Pressed states |
| `--brand-caramel` | `#9C6A3A` | Medium brown in the lettering's gradient | Secondary buttons, borders, main chart series |
| `--brand-gold` | `#C8963E` | Thin outer gold ring and "FRESH & DELICIOUS" / "EST. 2022" text | Dividers, selected chips, highlights |
| `--brand-croissant` | `#E08A3C` | Golden-orange crust of the croissant | Current item highlight, notification badge, key numbers |
| `--brand-butter` | `#F6D3A1` | Light highlights on the croissant | Icon circles, tile tints, chart hover |
| `--brand-ink` | `#2A1A10` | Near-black "The" and "Shop" | Body text |
| `--complement-teal` | `#2E6F86` | **Complementary** hue of the croissant orange (opposite on the color wheel), muted | Links, focus ring, second chart series, "info" badges |
| `--complement-sage` | `#7A9A6B` | **Split-complementary** soft green, calm next to the browns | "Goal reached" and positive trend |
| `--surface` | `#FFF8EF` | Cream (warm white like the logo's background) | Page background |
| `--surface-card` | `#FFFFFF` | Logo's white background | Cards and tiles |
| `--text-muted` | `#6E5A4E` | Softened brown | Labels, captions |
| `--warning` | `#C77700` | Status color, in the logo's warm family | Low stock |
| `--danger` | `#B3261E` | Status color | Sold out, down trend |

```css
:root {
  --brand-chocolate: #5A3414;
  --brand-chocolate-dark: #3B2210;
  --brand-caramel: #9C6A3A;
  --brand-gold: #C8963E;
  --brand-croissant: #E08A3C;
  --brand-butter: #F6D3A1;
  --brand-ink: #2A1A10;
  --complement-teal: #2E6F86;
  --complement-sage: #7A9A6B;
  --surface: #FFF8EF;
  --surface-card: #FFFFFF;
  --text-muted: #6E5A4E;
  --warning: #C77700;
  --danger: #B3261E;
}
```

**Usage rules:** the browns and the gold carry most of the interface (about 60% cream/white, 30% browns, 10% croissant orange and teal). Use orange for at most one highlight per screen. Teal is the only cool color, so keep it for links, focus and the second chart series.

**Checked contrast (on cream/white):** white on chocolate 10.9:1, ink 15.9:1, muted text 6.2:1, teal 5.3:1 and danger 6.5:1 are fine for any text. Caramel (4.4:1) and sage (3.2:1) are for large text, icons, borders and chart marks only. Croissant orange (2.7:1) is a fill or highlight only, never text on white; put `--brand-ink` text on it.

**Contrast:** all text must meet WCAG AA (4.5:1 for body text, 3:1 for large text and icons) on the background it sits on. If a derived brand color fails, darken it until it passes.

### 3.3 Typography

- Logo-style script (like "Bakery"): only for the splash tagline and big page titles, e.g. `"Pacifico", "Lobster", cursive`.
- Headings: a bold serif matching "The" and "Shop", e.g. `"Playfair Display", Georgia, serif`.
- Body and numbers: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`, with tabular numbers for figures.
- Base size **18 px** (bigger than usual for readability at the counter); KPI numbers 36–44 px.

## 4. Layout

Mobile (under 600 px): one column. Tablet (600–1023 px): two columns. Desktop (1024 px and up): sidebar navigation in place of the bottom bar, grid of up to four KPI tiles per row.

```
┌──────────────────────────────┐
│ (LOGO) The Bakery Shop [🔔]  │  Header, brand-chocolate, 72 px
├──────────────────────────────┤
│ [Today] [Week] [Month]       │  Period chips, 72 px tall
├──────────────────────────────┤
│ ┌────────────┐┌────────────┐ │
│ │ 💰 Revenue ││ 🧾 Orders  │ │  KPI tiles (2 per row)
│ │  $1,284    ││   142      │ │
│ │  ▲ 12%     ││  ▲ 5%      │ │
│ └────────────┘└────────────┘ │
│ ┌────────────┐┌────────────┐ │
│ │ 🥐 Items   ││ 🛒 Avg bag │ │
│ │   396      ││  $9.04     │ │
│ └────────────┘└────────────┘ │
├──────────────────────────────┤
│ Sales by hour   (bar chart)  │
├──────────────────────────────┤
│ Top sellers     (list)       │
│ 🥖 Baguette      48   $144   │
│ 🥐 Croissant     41   $123   │
│ 🍰 Cheesecake    12   $96    │
├──────────────────────────────┤
│ Low stock / sold out alerts  │
├──────────────────────────────┤
│  🏠     📊     🥐     ⚙️     │  Bottom nav, 88 px, icons 40 px
│ Home  Reports Products Settings│
└──────────────────────────────┘
```

## 5. Components

### 5.1 Header
- Background `--brand-chocolate` with a 2 px `--brand-gold` bottom line (echoing the logo's rings). Logo in a white circle; "The Bakery Shop" in white serif text.
- Notification bell and refresh buttons: 72 × 72 px, badge with the alert count.

### 5.2 Period selector
- Segmented chips: **Today**, **Week**, **Month**, **Custom** (date picker).
- Each chip at least 72 px tall; the selected chip is filled `--brand-gold` with `--brand-ink` text; the others have a `--brand-caramel` outline.

### 5.3 KPI tiles
- Four tiles: **Revenue**, **Orders**, **Items sold**, **Average order value**.
- Each tile: 48 px icon in `--brand-chocolate` inside a `--brand-butter` circle, label, big number, and change against the previous period (▲ `--complement-sage` / ▼ `--danger`, always with the arrow, not color alone).
- The whole tile is tappable (opens the detail report), at least 120 px tall.

### 5.4 Sales by hour chart
- Vertical bars from opening to closing time, bars in `--brand-caramel`, current hour highlighted in `--brand-croissant`; yesterday's line for comparison in `--complement-teal`.
- Tapping a bar shows a tooltip with the hour, revenue and order count.
- Visible bar width at least 24 px; the chart scrolls sideways inside its card on narrow screens if needed.

### 5.5 Sales by category
- Horizontal bar chart (Bread, Pastries, Cakes, Drinks, Other), sorted from largest to smallest, bars in `--brand-caramel`, values labelled at the end of each bar. No pie charts.

### 5.6 Top sellers list
- Top 5 products: product icon (40 px), name, units sold, revenue.
- Each row at least 80 px tall; tapping a row opens the product's trend.

### 5.7 Stock alerts
- Cards for products **low in stock** (`--warning`) and **sold out** (`--danger`), each with an icon and text label.
- Large "Restock" button (84 px tall, full width on mobile).

### 5.8 Bottom navigation
- Four items: **Home**, **Reports**, **Products**, **Settings**.
- 88 px tall, 40 px icons with text labels under them, active item in `--brand-chocolate` with a 4 px `--brand-croissant` top indicator; inactive items `--text-muted`.
- Fixed to the bottom; respects the device safe area (`env(safe-area-inset-bottom)`).

### 5.9 Buttons
| Type | Height | Style |
|------|--------|-------|
| Primary | 84 px | `--brand-chocolate` fill, white text, 16 px radius |
| Secondary | 72 px | `--brand-caramel` 2 px outline, `--brand-chocolate` text |
| Icon button | 72 × 72 px | 38 px icon, circular hit area |

All buttons have a visible pressed state (`--brand-chocolate-dark`) and a focus ring (3 px `--complement-teal`).

## 6. Data

### 6.1 Sale record
```json
{
  "id": "S-10293",
  "timestamp": "2026-12-06T08:42:00Z",
  "items": [
    { "productId": "P-001", "name": "Croissant", "category": "Pastries", "qty": 2, "unitPrice": 3.00 }
  ],
  "total": 6.00,
  "paymentMethod": "card"
}
```

### 6.2 Product record
```json
{ "id": "P-001", "name": "Croissant", "category": "Pastries", "price": 3.00, "stock": 14, "lowStockThreshold": 10, "icon": "croissant" }
```

### 6.3 Calculations
- **Revenue** = sum of `total` in the period.
- **Orders** = count of sales in the period.
- **Items sold** = sum of `qty` across all items.
- **Average order value** = Revenue ÷ Orders.
- **Change %** = (current period − previous equal-length period) ÷ previous period × 100.
- Data refreshes every 60 seconds and on pull-to-refresh.

## 7. Accessibility and usability

- Tap targets at least 72 × 72 px; text at least 16 px (base 18 px).
- WCAG AA contrast; trends shown with arrows and text as well as color.
- All icons have text labels or `aria-label`s.
- Supports system font scaling up to 200% without breaking the layout.
- Works one-handed: primary actions sit in the lower half of the screen.

## 8. Technical notes

- Responsive HTML/CSS with CSS custom properties for the tokens in §3.2.
- Installable as a PWA (manifest using the logo icons and `theme_color` = `#5A3414`, `background_color` = `#FFF8EF`).
- Icons from one consistent set (e.g. rounded outline style), at least 32 px.
- First load under 2 seconds on 4G; charts render without layout shift.

## 9. Acceptance checklist

- [ ] Logo appears in the header, the splash screen and the home-screen icon.
- [ ] Only the palette in §3.2 is used, and every text/background pair passes WCAG AA.
- [ ] The logo file `assets/logo.png` is committed and is never stretched or recolored.
- [ ] Every button and tappable element measures at least 72 × 72 px; icons at least 32 px.
- [ ] No horizontal scrolling at 360 px width; layout adapts at 600 px and 1024 px.
- [ ] KPI tiles, hourly chart, category chart, top sellers and stock alerts all show correct values for Today / Week / Month.
