// Data access for Habiba Stores.
// One SQLite file, opened synchronously with better-sqlite3. Every read the
// storefront and the API need lives here, so the pages and the JSON API can
// never disagree about the catalogue.

import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
import { store } from './seed-data.js';

export const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const dbPath = process.env.HABIBA_DB || path.join(rootDir, 'data', 'habiba.db');

export function openDb(file = dbPath) {
  if (file !== ':memory:' && !fs.existsSync(file)) {
    throw new Error(`No database at ${file}. Run "npm run seed" first.`);
  }
  const db = new Database(file);
  db.pragma('foreign_keys = ON');
  return db;
}

const productRow = `
  SELECT p.*, c.slug AS category_slug, c.name AS category_name
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

export function listCategories(db) {
  return db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count
       FROM categories c ORDER BY c.sort_order, c.name`
    )
    .all();
}

export function getCategory(db, slug) {
  return db.prepare('SELECT * FROM categories WHERE slug = ?').get(slug) || null;
}

export function listProducts(db, { category, q, sort = 'featured', featured, limit } = {}) {
  const where = [];
  const params = {};
  if (category) {
    where.push('c.slug = @category');
    params.category = category;
  }
  if (featured) where.push('p.featured = 1');
  if (q) {
    where.push('(p.name LIKE @q OR p.summary LIKE @q OR p.material LIKE @q OR c.name LIKE @q)');
    params.q = `%${q}%`;
  }
  const order =
    {
      'price-asc': 'p.price ASC',
      'price-desc': 'p.price DESC',
      newest: 'p.id DESC',
      name: 'p.name ASC',
      featured: 'p.featured DESC, p.id ASC',
    }[sort] || 'p.featured DESC, p.id ASC';

  const sql =
    productRow +
    (where.length ? ` WHERE ${where.join(' AND ')}` : '') +
    ` ORDER BY ${order}` +
    (limit ? ' LIMIT @limit' : '');
  if (limit) params.limit = limit;
  return db.prepare(sql).all(params);
}

export function getProduct(db, slug) {
  return db.prepare(`${productRow} WHERE p.slug = ?`).get(slug) || null;
}

export function relatedProducts(db, product, count = 4) {
  return db
    .prepare(
      `${productRow} WHERE p.category_id = ? AND p.id != ? ORDER BY p.featured DESC, RANDOM() LIMIT ?`
    )
    .all(product.category_id, product.id, count);
}

export function categorySlugs(db) {
  return listCategories(db).map((c) => c.slug);
}

// ------------------------------------------------------------------ orders

const ORDER_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function newOrderCode() {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += ORDER_CODE_ALPHABET[Math.floor(Math.random() * ORDER_CODE_ALPHABET.length)];
  }
  return `HS-${code}`;
}

export function shippingFor(subtotal) {
  if (subtotal >= store.freeShippingOver) return 0;
  return store.shipping;
}

export class OrderError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'OrderError';
    this.field = field;
  }
}

/**
 * Validate an order payload, price it from the database and store it.
 * The client only sends slugs, sizes and quantities: prices always come from
 * the products table, so a tampered cart cannot change what is charged.
 */
export function createOrder(db, payload) {
  const name = String(payload?.customer_name || '').trim();
  const phone = String(payload?.phone || '').trim();
  const city = String(payload?.city || '').trim();
  const address = String(payload?.address || '').trim();
  const email = String(payload?.email || '').trim();
  const notes = String(payload?.notes || '').trim();
  const items = Array.isArray(payload?.items) ? payload.items : [];

  if (name.length < 2) throw new OrderError('Please write your full name.', 'customer_name');
  if (!/^[0-9+\s()-]{7,20}$/.test(phone)) throw new OrderError('Please write a phone number we can call.', 'phone');
  if (city.length < 2) throw new OrderError('Please write your city.', 'city');
  if (address.length < 5) throw new OrderError('Please write an address with a street and a building.', 'address');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new OrderError('That email does not look right.', 'email');
  if (!items.length) throw new OrderError('Your cart is empty.', 'items');

  const getBySlug = db.prepare('SELECT * FROM products WHERE slug = ?');
  const lines = [];
  let subtotal = 0;

  for (const item of items) {
    const product = getBySlug.get(String(item?.slug || ''));
    if (!product) throw new OrderError(`We could not find "${item?.slug}" in the catalogue.`, 'items');
    const qty = Math.max(1, Math.min(20, Number.parseInt(item?.qty, 10) || 1));
    if (qty > product.stock) {
      throw new OrderError(`Only ${product.stock} left of ${product.name}.`, 'items');
    }
    const size = String(item?.size || product.sizes.split(',')[0]).trim().slice(0, 40);
    subtotal += product.price * qty;
    lines.push({ product, size, qty });
  }

  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  const insertOrder = db.prepare(`
    INSERT INTO orders (code, customer_name, phone, email, city, address, notes, subtotal, shipping, total)
    VALUES (@code, @customer_name, @phone, @email, @city, @address, @notes, @subtotal, @shipping, @total)
  `);
  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, product_name, size, unit_price, quantity)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const takeStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

  const place = db.transaction(() => {
    let code = newOrderCode();
    while (db.prepare('SELECT 1 FROM orders WHERE code = ?').get(code)) code = newOrderCode();
    const info = insertOrder.run({
      code,
      customer_name: name,
      phone,
      email: email || null,
      city,
      address,
      notes: notes || null,
      subtotal,
      shipping,
      total,
    });
    const orderId = info.lastInsertRowid;
    for (const line of lines) {
      insertItem.run(orderId, line.product.id, line.product.name, line.size, line.product.price, line.qty);
      takeStock.run(line.qty, line.product.id);
    }
    return orderId;
  });

  const orderId = place();
  return getOrder(db, orderId);
}

export function getOrder(db, id) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order) return null;
  order.items = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id').all(id);
  return order;
}

export function listOrders(db, limit = 100) {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT ?').all(limit);
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id');
  return orders.map((order) => ({ ...order, items: items.all(order.id) }));
}

export function setOrderStatus(db, id, status) {
  const allowed = ['new', 'packed', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) throw new OrderError(`Unknown status "${status}".`, 'status');
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
  return getOrder(db, id);
}

export function catalogueForClient(db) {
  return {
    store,
    categories: listCategories(db),
    products: listProducts(db).map((p) => ({
      slug: p.slug,
      name: p.name,
      price: p.price,
      compare_at: p.compare_at,
      category: p.category_slug,
      category_name: p.category_name,
      image: p.image,
      sizes: p.sizes.split(',').map((s) => s.trim()),
      stock: p.stock,
    })),
  };
}
