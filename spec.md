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
  - Header: full logo, large (88 px tall, about 110 px wide), in a white rounded frame on the left. On phones the logo carries the name, so the text "The Bakery Shop" is only shown from tablet width up.
  - Splash/login screen: full badge centered, 300 px tall, on `--surface`, with the tagline "Fresh & Delicious" under it.
  - Favicon / home-screen icon: square crop of the logo (`assets/icon-192.png`, `assets/icon-512.png`).
  - Keep clear space around the logo of at least ¼ of its height. Never stretch it or recolor it. The logo has a white background, so always place it on white or `--surface` (inside a white circle in the brown header).

### 3.2 Color palette

The interface uses **shades of green**. Green is the complementary color of the warm browns and oranges in the logo, so the logo stands out against it. The gold ring and the orange croissant from the logo are kept as highlight colors. All values are CSS custom properties.

| Token | Value | Role |
|-------|-------|------|
| `--brand-green` | `#1F4D36` (deep forest) | Header, primary buttons, headings, active nav |
| `--brand-green-dark` | `#133224` | Pressed states |
| `--brand-green-mid` | `#2E7D4F` | Outlines, secondary buttons, main chart bars |
| `--brand-green-light` | `#D4EBDC` | Icon circles, pressed tint |
| `--brand-gold` | `#C8963E` (logo's outer ring) | Selected period chip, header underline |
| `--brand-croissant` | `#E08A3C` (logo's croissant) | Notification badge, active-nav indicator |
| `--brand-ink` | `#14261C` | Body text |
| `--complement-teal` | `#2E6F86` | Focus ring |
| `--surface` | `#F4F9F3` | Page background (very light green) |
| `--surface-card` | `#FFFFFF` | Cards, and the logo's white background |
| `--text-muted` | `#52645A` | Labels, captions |
| `--warning` | `#C77700` | Low stock |
| `--danger` | `#B3261E` | Sold out, down trend |
| `--chart-current` | `#2E7D4F` | Bars for the selected period |
| `--chart-previous` | `#C0561A` | Comparison line (previous period) |
| `--chart-highlight` | `#1F4D36` | Current hour |

The chart pair (`#2E7D4F` green and `#C0561A` orange-brown) was run through a palette validator for colorblind separation and contrast, and passes.

```css
:root {
  --brand-green: #1F4D36;
  --brand-green-dark: #133224;
  --brand-green-mid: #2E7D4F;
  --brand-green-light: #D4EBDC;
  --brand-gold: #C8963E;
  --brand-croissant: #E08A3C;
  --brand-ink: #14261C;
  --complement-teal: #2E6F86;
  --surface: #F4F9F3;
  --surface-card: #FFFFFF;
  --text-muted: #52645A;
  --warning: #C77700;
  --danger: #B3261E;
  --chart-current: #2E7D4F;
  --chart-previous: #C0561A;
  --chart-highlight: #1F4D36;
}
```

**Usage rules:** about 60% light green/white surfaces, 30% greens, 10% gold and orange. Use orange for at most one highlight per screen.

**Checked contrast:** white on `--brand-green` is about 10:1, and ink on the surface is above 15:1. Orange (`--brand-croissant`) is a fill or highlight only, never text on white; put ink text on it.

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
- Background `--brand-green` with a 2 px `--brand-gold` bottom line (echoing the logo's rings). Logo in a white rounded frame (see §3.1); "The Bakery Shop" in white serif text from tablet width up.
- Notification bell and refresh buttons: 72 × 72 px, badge with the alert count.

### 5.2 Period selector
- Segmented chips: **Today**, **Week**, **Month**, **Custom** (date picker).
- Each chip at least 72 px tall; the selected chip is filled `--brand-gold` with `--brand-ink` text; the others have a `--brand-green-mid` outline.

### 5.3 KPI tiles
- Four tiles: **Revenue**, **Orders**, **Items sold**, **Average order value**.
- Each tile: 48 px icon in `--brand-green` inside a `--brand-green-light` circle, label, big number, and change against the previous period (▲ `--complement-sage` / ▼ `--danger`, always with the arrow, not color alone).
- The whole tile is tappable (opens the detail report), at least 120 px tall.

### 5.4 Sales by hour chart
- Vertical bars from opening to closing time, bars in `--brand-green-mid`, current hour highlighted in `--brand-croissant`; yesterday's line for comparison in `--complement-teal`.
- Tapping a bar shows a tooltip with the hour, revenue and order count.
- Visible bar width at least 24 px; the chart scrolls sideways inside its card on narrow screens if needed.

### 5.5 Sales by category
- Horizontal bar chart (Bread, Pastries, Cakes, Drinks, Other), sorted from largest to smallest, bars in `--brand-green-mid`, values labelled at the end of each bar. No pie charts.

### 5.6 Top sellers list
- Top 5 products: product icon (40 px), name, units sold, revenue.
- Each row at least 80 px tall; tapping a row opens the product's trend.

### 5.7 Stock alerts
- Cards for products **low in stock** (`--warning`) and **sold out** (`--danger`), each with an icon and text label.
- Large "Restock" button (84 px tall, full width on mobile).

### 5.8 Bottom navigation
- Four items: **Home**, **Reports**, **Products**, **Settings**.
- 88 px tall, 40 px icons with text labels under them, active item in `--brand-green` with a 4 px `--brand-croissant` top indicator; inactive items `--text-muted`.
- Fixed to the bottom; respects the device safe area (`env(safe-area-inset-bottom)`).

### 5.9 Buttons
| Type | Height | Style |
|------|--------|-------|
| Primary | 84 px | `--brand-green` fill, white text, 16 px radius |
| Secondary | 72 px | `--brand-green-mid` 2 px outline, `--brand-green` text |
| Icon button | 72 × 72 px | 38 px icon, circular hit area |

All buttons have a visible pressed state (`--brand-green-dark`) and a focus ring (3 px `--complement-teal`).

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
- Installable as a PWA (manifest using the logo icons and `theme_color` = `#1F4D36`, `background_color` = `#F4F9F3`).
- Icons from one consistent set (e.g. rounded outline style), at least 32 px.
- First load under 2 seconds on 4G; charts render without layout shift.

## 9. Acceptance checklist

- [ ] Logo appears in the header, the splash screen and the home-screen icon.
- [ ] Only the palette in §3.2 is used, and every text/background pair passes WCAG AA.
- [ ] The logo file `assets/logo.png` is committed and is never stretched or recolored.
- [ ] Every button and tappable element measures at least 72 × 72 px; icons at least 32 px.
- [ ] No horizontal scrolling at 360 px width; layout adapts at 600 px and 1024 px.
- [ ] KPI tiles, hourly chart, category chart, top sellers and stock alerts all show correct values for Today / Week / Month.
