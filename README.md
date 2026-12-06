# The Bakery Shop — Sales Dashboard

Mobile-friendly sales dashboard for The Bakery Shop (*Fresh & Delicious · Est. 2022*). The full spec is in [spec.md](spec.md).

## Run it

Open `index.html` in a browser. No build step or server is needed.

To install it on a phone's home screen (PWA), serve the folder over HTTPS, e.g. with GitHub Pages.

## What's inside

| Path | What it is |
|------|------------|
| `index.html` | Page structure, bottom navigation, icon set |
| `css/styles.css` | Brand colors from the logo, large tap targets, phone / tablet / desktop layouts |
| `js/app.js` | Calculations (revenue, orders, items, average order, change vs previous period) and charts |
| `js/data.js` | **Sample data**, generated, not real sales |
| `assets/` | Logo and home-screen icons |
| `manifest.webmanifest` | App name, colors and icons for installing on a phone |

## Connecting real data

Replace `js/data.js` with code that sets `window.BakeryData` from the point-of-sale system, using the same shape: `PRODUCTS`, `CATEGORIES`, `OPEN_HOUR`, `CLOSE_HOUR` and `sales` (records as in spec.md §6, sorted by `timestamp` in milliseconds). Set `isSample: false`.
