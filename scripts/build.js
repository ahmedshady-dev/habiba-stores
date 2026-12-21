// Render the storefront into public/ from the SQLite database.
//
//   npm run build
//
// Every page is written as plain HTML, so the same folder works on any static
// host (beacon.host, GitHub Pages, Netlify) and is also served by server.js.
// Run `npm run seed` first if data/habiba.db does not exist yet.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { openDb, rootDir, listCategories, listProducts, getProduct, relatedProducts, catalogueForClient } from '../src/db.js';
import { store } from '../src/seed-data.js';
import {
  homePage,
  shopPage,
  categoryPage,
  productPage,
  aboutPage,
  cartPage,
  adminPage,
  notFoundPage,
  setAssetVersion,
} from '../src/render.js';

const publicDir = path.join(rootDir, 'public');
const siteUrl = (process.env.SITE_URL || 'https://habiba-stores.beacon.host').replace(/\/$/, '');

const db = openDb();
const categories = listCategories(db);
const products = listProducts(db);
const featured = products.filter((p) => p.featured);

// One version for the CSS and JS, so browsers pick up a redeploy.
const assetFiles = ['assets/css/style.css', 'assets/js/store.js', 'assets/js/shop.js', 'assets/js/product.js', 'assets/js/cart.js'];
const assetHash = crypto
  .createHash('sha1')
  .update(assetFiles.map((file) => fs.readFileSync(path.join(publicDir, file))).join(''))
  .digest('hex')
  .slice(0, 8);
setAssetVersion(assetHash);

const write = (file, html) => {
  const target = path.join(publicDir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html);
  return { file, bytes: Buffer.byteLength(html) };
};

const written = [];

written.push(
  write(
    'index.html',
    homePage({ categories, featured: featured.length ? featured : products.slice(0, 8), store })
  )
);
written.push(write('shop.html', shopPage({ categories, products, store })));
written.push(write('about.html', aboutPage({ categories, store })));
written.push(write('cart.html', cartPage({ categories, store })));
written.push(write('admin.html', adminPage({ categories, store })));
written.push(write('404.html', notFoundPage({ categories, store })));

for (const category of categories) {
  const items = listProducts(db, { category: category.slug });
  written.push(write(`category/${category.slug}.html`, categoryPage({ category, products: items, categories, store })));
}

for (const product of products) {
  const related = relatedProducts(db, product, 4);
  written.push(write(`product/${product.slug}.html`, productPage({ product, related, categories, store })));
}

// The catalogue the browser needs for the cart and the search.
written.push(write('data/catalog.json', JSON.stringify(catalogueForClient(db), null, 2)));

// A small monogram favicon, drawn rather than shipped as a binary.
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#191712"/>
  <text x="32" y="45" font-family="Georgia, serif" font-size="38" fill="#f5efe4" text-anchor="middle">H</text>
  <circle cx="50" cy="16" r="4" fill="#a9522f"/>
</svg>`;
written.push(write('assets/img/favicon.svg', favicon));

written.push(
  write(
    'robots.txt',
    `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`
  )
);

const urls = [
  '/',
  '/shop.html',
  '/about.html',
  '/cart.html',
  ...categories.map((c) => `/category/${c.slug}.html`),
  ...products.map((p) => `/product/${p.slug}.html`),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${siteUrl}${u}</loc></url>`).join('\n')}
</urlset>
`;
written.push(write('sitemap.xml', sitemap));

db.close();

const total = written.reduce((sum, item) => sum + item.bytes, 0);
console.log(`Built ${written.length} files into public/ (${(total / 1024).toFixed(1)} KB of HTML)`);
console.log(`  ${categories.length} category pages, ${products.length} product pages`);
console.log(`  site URL for sitemap: ${siteUrl}`);
