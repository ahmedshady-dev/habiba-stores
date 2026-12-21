// Create data/habiba.db from src/schema.sql and the catalogue in src/seed-data.js.
// Safe to run repeatedly: it drops and rebuilds the tables.

import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { rootDir, dbPath } from '../src/db.js';
import { categories, products } from '../src/seed-data.js';

const schema = fs.readFileSync(path.join(rootDir, 'src', 'schema.sql'), 'utf8');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');
db.exec(schema);

const insertCategory = db.prepare(`
  INSERT INTO categories (slug, name, tagline, intro, image, sort_order)
  VALUES (@slug, @name, @tagline, @intro, @image, @sort_order)
`);
const insertProduct = db.prepare(`
  INSERT INTO products (slug, name, category_id, price, compare_at, badge, summary, description,
                        material, sizes, care, image, featured, stock)
  VALUES (@slug, @name, @category_id, @price, @compare_at, @badge, @summary, @description,
          @material, @sizes, @care, @image, @featured, @stock)
`);

const seed = db.transaction(() => {
  categories.forEach((category, index) => {
    insertCategory.run({ ...category, sort_order: index });
  });

  const idBySlug = new Map(
    db.prepare('SELECT id, slug FROM categories').all().map((row) => [row.slug, row.id])
  );

  for (const product of products) {
    const categoryId = idBySlug.get(product.category);
    if (!categoryId) throw new Error(`Product ${product.slug} points at unknown category ${product.category}`);
    insertProduct.run({
      slug: product.slug,
      name: product.name,
      category_id: categoryId,
      price: product.price,
      compare_at: product.compare_at ?? null,
      badge: product.badge ?? null,
      summary: product.summary,
      description: product.description,
      material: product.material,
      sizes: product.sizes,
      care: product.care,
      image: product.image,
      featured: product.featured ? 1 : 0,
      stock: product.stock ?? 0,
    });
  }
});

seed();

const counts = {
  categories: db.prepare('SELECT COUNT(*) AS n FROM categories').get().n,
  products: db.prepare('SELECT COUNT(*) AS n FROM products').get().n,
};
db.close();

console.log(`Seeded ${dbPath}`);
console.log(`  ${counts.categories} categories, ${counts.products} products`);
