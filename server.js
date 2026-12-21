// Habiba Stores - the server.
//
//   npm start        serves the built storefront and the JSON API on :3000
//
// The storefront in public/ is static, so this server does two things: it
// serves those files, and it answers /api/* for the cart, the order book and
// the orders page. Prices and stock live in SQLite; the browser never sends a
// price.

import path from 'node:path';
import express from 'express';
import {
  openDb,
  rootDir,
  listCategories,
  getCategory,
  listProducts,
  getProduct,
  relatedProducts,
  createOrder,
  listOrders,
  setOrderStatus,
  OrderError,
} from './src/db.js';

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'habiba-admin';
const publicDir = path.join(rootDir, 'public');

export function createApp(db) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  const wrap = (handler) => (req, res, next) => {
    try {
      handler(req, res, next);
    } catch (error) {
      next(error);
    }
  };

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, store: 'habiba', time: new Date().toISOString() });
  });

  app.get(
    '/api/categories',
    wrap((req, res) => {
      res.json({ categories: listCategories(db) });
    })
  );

  app.get(
    '/api/categories/:slug',
    wrap((req, res) => {
      const category = getCategory(db, req.params.slug);
      if (!category) return res.status(404).json({ error: 'No such category.' });
      res.json({ category, products: listProducts(db, { category: category.slug }) });
    })
  );

  app.get(
    '/api/products',
    wrap((req, res) => {
      const { category, q, sort, featured, limit } = req.query;
      const products = listProducts(db, {
        category,
        q,
        sort,
        featured: featured === '1' || featured === 'true',
        limit: limit ? Math.min(100, Number(limit) || 0) : undefined,
      });
      res.json({ count: products.length, products });
    })
  );

  app.get(
    '/api/products/:slug',
    wrap((req, res) => {
      const product = getProduct(db, req.params.slug);
      if (!product) return res.status(404).json({ error: 'No such product.' });
      res.json({ product, related: relatedProducts(db, product, 4) });
    })
  );

  app.post(
    '/api/orders',
    wrap((req, res) => {
      const order = createOrder(db, req.body || {});
      res.status(201).json({
        code: order.code,
        id: order.id,
        subtotal: order.subtotal,
        shipping: order.shipping,
        total: order.total,
        items: order.items.map((item) => ({
          name: item.product_name,
          size: item.size,
          quantity: item.quantity,
          unit_price: item.unit_price,
        })),
      });
    })
  );

  const requireAdmin = (req, res, next) => {
    const key = req.get('x-admin-key') || req.query.key;
    if (key !== ADMIN_KEY) return res.status(401).json({ error: 'Wrong admin key.' });
    next();
  };

  app.get(
    '/api/orders',
    requireAdmin,
    wrap((req, res) => {
      res.json({ orders: listOrders(db, Math.min(200, Number(req.query.limit) || 100)) });
    })
  );

  app.patch(
    '/api/orders/:id',
    requireAdmin,
    wrap((req, res) => {
      const order = setOrderStatus(db, Number(req.params.id), String(req.body?.status || ''));
      if (!order) return res.status(404).json({ error: 'No such order.' });
      res.json({ order });
    })
  );

  app.use(express.static(publicDir, { extensions: ['html'], maxAge: '1h' }));

  app.use((req, res) => {
    res.status(404).sendFile(path.join(publicDir, '404.html'));
  });

  app.use((error, req, res, next) => {
    if (error instanceof OrderError) {
      return res.status(400).json({ error: error.message, field: error.field });
    }
    console.error(error);
    res.status(500).json({ error: 'Something went wrong on our side.' });
  });

  return app;
}

// Only listen when run directly, so tests can import createApp.
if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  const db = openDb();
  const app = createApp(db);
  app.listen(PORT, () => {
    console.log(`Habiba Stores on http://localhost:${PORT}`);
    console.log(`  orders page: http://localhost:${PORT}/admin.html (admin key: ${ADMIN_KEY})`);
  });
}
