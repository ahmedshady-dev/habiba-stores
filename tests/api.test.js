// API tests. They build a throwaway database, start the app on a random port
// and talk to it over HTTP, which is how the browser will talk to it too.
//
//   npm test

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server.js';
import { openDb, rootDir } from '../src/db.js';

const ADMIN_KEY = process.env.ADMIN_KEY || 'habiba-admin';
let tmpDir;
let db;
let server;
let base;

before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'habiba-test-'));
  const dbFile = path.join(tmpDir, 'test.db');
  execFileSync(process.execPath, [path.join(rootDir, 'scripts', 'seed.js')], {
    env: { ...process.env, HABIBA_DB: dbFile },
    stdio: 'pipe',
  });
  db = openDb(dbFile);
  const app = createApp(db);
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server && server.close();
  db && db.close();
  if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
});

const get = (pathname) => fetch(base + pathname);
const post = (pathname, body, headers = {}) =>
  fetch(base + pathname, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

test('health answers', async () => {
  const response = await get('/api/health');
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.ok, true);
});

test('categories come back with product counts', async () => {
  const response = await get('/api/categories');
  assert.equal(response.status, 200);
  const { categories } = await response.json();
  assert.equal(categories.length, 7);
  assert.ok(categories.every((category) => category.product_count > 0));
  const towels = categories.find((category) => category.slug === 'towels');
  assert.equal(towels.product_count, 4);
});

test('products can be filtered by category', async () => {
  const response = await get('/api/products?category=sofas');
  const { count, products } = await response.json();
  assert.equal(count, 4);
  assert.ok(products.every((product) => product.category_slug === 'sofas'));
});

test('products can be searched', async () => {
  const response = await get('/api/products?q=cotton');
  const { products } = await response.json();
  assert.ok(products.length > 0);
  assert.ok(products.every((product) => /cotton/i.test(product.material + product.name + product.summary)));
});

test('products sort by price', async () => {
  const response = await get('/api/products?sort=price-asc');
  const { products } = await response.json();
  const prices = products.map((product) => product.price);
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
});

test('one product comes back with related pieces from its category', async () => {
  const response = await get('/api/products/sakina-bath-towel-set');
  assert.equal(response.status, 200);
  const { product, related } = await response.json();
  assert.equal(product.name, 'Sakina Bath Towel Set');
  assert.ok(related.length > 0);
  assert.ok(related.every((item) => item.category_slug === 'towels'));
  assert.ok(related.every((item) => item.slug !== product.slug));
});

test('an unknown product is a 404', async () => {
  const response = await get('/api/products/not-a-real-product');
  assert.equal(response.status, 404);
});

test('an order is priced from the database and stored', async () => {
  const response = await post('/api/orders', {
    customer_name: 'Mona Farouk',
    phone: '01001234567',
    city: 'Tanta',
    address: '12 El Geish Street, third floor',
    items: [{ slug: 'sakina-bath-towel-set', size: 'Bath', qty: 2 }],
  });
  assert.equal(response.status, 201);
  const order = await response.json();
  assert.match(order.code, /^HS-[A-Z0-9]{6}$/);
  assert.equal(order.subtotal, 1380); // 690 x 2
  assert.equal(order.shipping, 75);
  assert.equal(order.total, 1455);
  assert.equal(order.items[0].quantity, 2);
});

test('delivery is free over the threshold', async () => {
  const response = await post('/api/orders', {
    customer_name: 'Omar Hassan',
    phone: '01112223344',
    city: 'Cairo',
    address: '5 Makram Ebeid Street, Nasr City',
    items: [{ slug: 'zahra-three-seat-sofa', qty: 1 }],
  });
  assert.equal(response.status, 201);
  const order = await response.json();
  assert.equal(order.shipping, 0);
  assert.equal(order.total, 12900);
});

test('a tampered price is ignored', async () => {
  const response = await post('/api/orders', {
    customer_name: 'Sara Adel',
    phone: '01098765432',
    city: 'Alexandria',
    address: '9 Corniche Road, Sporting',
    items: [{ slug: 'waffle-spa-towel', qty: 1, price: 1 }],
  });
  const order = await response.json();
  assert.equal(order.subtotal, 320);
});

test('an order without a name is refused', async () => {
  const response = await post('/api/orders', {
    customer_name: '',
    phone: '01001234567',
    city: 'Tanta',
    address: '12 El Geish Street',
    items: [{ slug: 'waffle-spa-towel', qty: 1 }],
  });
  assert.equal(response.status, 400);
  const data = await response.json();
  assert.equal(data.field, 'customer_name');
});

test('an order for a product that does not exist is refused', async () => {
  const response = await post('/api/orders', {
    customer_name: 'Yara Samir',
    phone: '01001112223',
    city: 'Tanta',
    address: '3 El Bahr Street',
    items: [{ slug: 'ghost-product', qty: 1 }],
  });
  assert.equal(response.status, 400);
});

test('an order larger than the stock is refused', async () => {
  const response = await post('/api/orders', {
    customer_name: 'Yara Samir',
    phone: '01001112223',
    city: 'Tanta',
    address: '3 El Bahr Street',
    items: [{ slug: 'zahra-three-seat-sofa', qty: 20 }],
  });
  assert.equal(response.status, 400);
});

test('the order book needs the admin key', async () => {
  const denied = await get('/api/orders');
  assert.equal(denied.status, 401);

  const allowed = await fetch(base + '/api/orders', { headers: { 'x-admin-key': ADMIN_KEY } });
  assert.equal(allowed.status, 200);
  const { orders } = await allowed.json();
  assert.ok(orders.length >= 2);
  assert.ok(orders[0].items.length > 0);
});

test('placing an order takes the stock down', async () => {
  const before = await (await get('/api/products/waffle-spa-towel')).json();
  await post('/api/orders', {
    customer_name: 'Nada Ibrahim',
    phone: '01233445566',
    city: 'Mansoura',
    address: '18 El Gomhoria Street',
    items: [{ slug: 'waffle-spa-towel', qty: 2 }],
  });
  const after = await (await get('/api/products/waffle-spa-towel')).json();
  assert.equal(after.product.stock, before.product.stock - 2);
});

test('the build writes every page', async () => {
  execFileSync(process.execPath, [path.join(rootDir, 'scripts', 'build.js')], {
    env: { ...process.env, HABIBA_DB: path.join(tmpDir, 'test.db') },
    stdio: 'pipe',
  });

  const pages = [
    'index.html',
    'shop.html',
    'about.html',
    'cart.html',
    'category/towels.html',
    'product/sakina-bath-towel-set.html',
  ];
  for (const page of pages) {
    const file = path.join(rootDir, 'public', page);
    assert.ok(fs.existsSync(file), `${page} should exist`);
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /Habiba Stores/);
    assert.match(html, /ahmed-shady\.beacon\.host/);
  }

  const catalog = JSON.parse(fs.readFileSync(path.join(rootDir, 'public', 'data', 'catalog.json'), 'utf8'));
  assert.equal(catalog.products.length, 28);
  assert.equal(catalog.categories.length, 7);
});
