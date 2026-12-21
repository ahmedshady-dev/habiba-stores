// Download the store photography.
//
// The catalogue in src/seed-data.js refers to photos by their Unsplash id.
// This script fetches each one at the size the site needs, as WebP, into
// public/assets/img/. Run it once before the first build, or whenever a photo
// id changes. Node 18+ only, no dependencies.
//
//   npm run images
//
// Free to use under the Unsplash licence (unsplash.com/license). Swap any of
// these for the store's own photographs by changing the id in seed-data.js and
// running this script again.

import fs from 'node:fs';
import path from 'node:path';
import { rootDir } from '../src/db.js';
import { categories, products, heroImages } from '../src/seed-data.js';

const outDir = path.join(rootDir, 'public', 'assets', 'img');
const jobs = [];

const add = (photoId, file, params) =>
  jobs.push({ url: `https://images.unsplash.com/${photoId}?${params}&fm=webp&fit=crop`, file });

for (const product of products) {
  add(product.image, `products/${product.slug}.webp`, 'w=900&h=1125&q=78&crop=entropy');
  add(product.image, `products/${product.slug}-detail.webp`, 'w=900&h=700&q=76&crop=entropy');
}

for (const category of categories) {
  add(category.image, `categories/${category.slug}.webp`, 'w=900&h=1125&q=78&crop=entropy');
}

add(heroImages.home, 'hero-home.webp', 'w=1900&h=1250&q=80&crop=entropy');
add(heroImages.about, 'hero-about.webp', 'w=1500&h=1100&q=78&crop=entropy');
add(heroImages.shop, 'hero-shop.webp', 'w=1900&h=760&q=78&crop=entropy');
add(heroImages.home, 'og.jpg', 'w=1200&h=630&q=82&crop=entropy&fm=jpg');

async function download(job) {
  const target = path.join(outDir, job.file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (fs.existsSync(target) && fs.statSync(target).size > 2000) {
    return { ...job, skipped: true };
  }
  const response = await fetch(job.url, { headers: { 'User-Agent': 'habiba-stores/1.0' } });
  if (!response.ok) throw new Error(`${response.status} for ${job.url}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 2000) throw new Error(`Suspiciously small image for ${job.url}`);
  fs.writeFileSync(target, buffer);
  return { ...job, bytes: buffer.length };
}

const results = [];
for (const job of jobs) {
  try {
    results.push(await download(job));
    process.stdout.write('.');
  } catch (error) {
    console.error(`\n${job.file}: ${error.message}`);
    process.exitCode = 1;
  }
}

const fresh = results.filter((r) => !r.skipped);
const total = results.reduce((sum, r) => sum + (r.bytes || 0), 0);
console.log(
  `\n${results.length} images in public/assets/img (${fresh.length} downloaded, ` +
    `${(total / 1024 / 1024).toFixed(1)} MB new)`
);
