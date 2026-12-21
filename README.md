# Habiba Stores

A demo storefront for a furniture and home-textiles shop in Tanta: seven
categories, twenty-eight sample pieces, and an order book behind them. The
store name, the manager credit (Shady Eid) and the seven Arabic category names
came from the brief; the rest of the copy is sample text, the prices and
delivery terms are placeholders, and the public site says so on every page.

**Live site:** https://habiba-stores.beacon.host
**Portfolio:** https://ahmed-shady.beacon.host

Built by Ahmed Shady as a portfolio project: HTML, CSS and plain JavaScript on
the front, Node and SQLite behind it.

---

## What is in the box

| Part | Where | What it does |
| --- | --- | --- |
| Storefront | `public/` | Every page, pre-rendered to HTML by the build. Plain CSS and JavaScript, no framework. |
| API | `server.js` | Express routes for the catalogue and the order book. |
| Database | `src/schema.sql`, `data/habiba.db` | SQLite: categories, products, orders, order items. |
| Catalogue | `src/seed-data.js` | The twenty-eight products and their copy. One source of truth for the database and the build. |
| Templates | `src/render.js` | The HTML for every page, generated from the database. |
| Tests | `tests/api.test.js` | Sixteen tests over the API and the build. |

## Run it

```bash
npm install
npm run seed     # creates data/habiba.db from the catalogue
npm run images   # downloads the photography into public/assets/img (once)
npm run build    # renders public/ from the database
npm start        # http://localhost:3000
```

`npm test` runs the API and build tests against a throwaway database.

The orders page is at `/admin.html`. It asks for the admin key, which is
`habiba-admin` unless you set `ADMIN_KEY` in the environment.

## How it is put together

**The catalogue is the database.** `src/seed-data.js` is seeded into SQLite by
`npm run seed`; `npm run build` reads it back and writes 45 files: the home
page, the shop, seven category pages, twenty-eight product pages, the cart,
the orders page, a 404, `sitemap.xml`, `robots.txt` and a `catalog.json` the
browser uses for the cart.

**Prices never come from the browser.** The cart sends slugs, sizes and
quantities. `POST /api/orders` looks each product up, prices the order from the
products table, checks the stock, takes the stock down and writes the order in
one transaction. A tampered price in the request is ignored.

**Delivery is one rule, in one place.** Flat EGP 75 inside Egypt, free over
EGP 2,500. `shippingFor()` in `src/db.js` is the only implementation; the cart
page shows the same numbers, and the API recomputes them.

**Motion, quietly.** Scroll reveals, a slow zoom on the hero, a marquee strip
and a hover lift on the product cards. Everything respects
`prefers-reduced-motion`.

## The API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/health` | Liveness check. |
| GET | `/api/categories` | Seven categories with product counts. |
| GET | `/api/categories/:slug` | One category and its products. |
| GET | `/api/products` | `?category=`, `?q=`, `?sort=price-asc\|price-desc\|name\|newest`, `?featured=1`, `?limit=`. |
| GET | `/api/products/:slug` | One product and four related pieces. |
| POST | `/api/orders` | Places an order. Returns the order code and the totals. |
| GET | `/api/orders` | The order book. Needs `x-admin-key`. |
| PATCH | `/api/orders/:id` | Moves an order's status. Needs `x-admin-key`. |

## Deploying

```bash
npm run build
BEACON_API_KEY=chk_... npm run deploy
```

`scripts/deploy.js` publishes `public/` to beacon.host with the documented
three-call flow (manifest, uploads, finalize) and prints the live URL. The
static build has no server, so the cart falls back to a browser-only preview
there; run `npm start` to place real orders in the database.

## Photography

The product photographs are free-licence Unsplash images
(https://unsplash.com/license), fetched by `scripts/fetch-images.js` at the
size the site needs. Each product keeps the photo id it came from, so a real
product shot can replace it by changing one line in `src/seed-data.js` and
running `npm run images` again.

The store itself is a demonstration: the prices, the delivery terms and the
order flow are built to show how the pieces fit together, and no order placed
on the public site is fulfilled.
