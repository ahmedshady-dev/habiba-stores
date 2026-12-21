-- Habiba Stores - database schema
-- SQLite. Created by `npm run seed`.

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;

CREATE TABLE categories (
  id          INTEGER PRIMARY KEY,
  slug        TEXT    NOT NULL UNIQUE,
  name        TEXT    NOT NULL,
  tagline     TEXT    NOT NULL,
  intro       TEXT    NOT NULL,
  image       TEXT    NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE products (
  id           INTEGER PRIMARY KEY,
  slug         TEXT    NOT NULL UNIQUE,
  name         TEXT    NOT NULL,
  category_id  INTEGER NOT NULL REFERENCES categories(id),
  price        INTEGER NOT NULL,           -- whole Egyptian pounds
  compare_at   INTEGER,                    -- old price, NULL when not on sale
  badge        TEXT,                       -- "New", "Bestseller", ...
  summary      TEXT    NOT NULL,
  description  TEXT    NOT NULL,
  material     TEXT    NOT NULL,
  sizes        TEXT    NOT NULL,           -- comma separated
  care         TEXT    NOT NULL,
  image        TEXT    NOT NULL,
  featured     INTEGER NOT NULL DEFAULT 0,
  stock        INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE orders (
  id            INTEGER PRIMARY KEY,
  code          TEXT    NOT NULL UNIQUE,   -- HS-XXXXXX, shown to the customer
  customer_name TEXT    NOT NULL,
  phone         TEXT    NOT NULL,
  email         TEXT,
  city          TEXT    NOT NULL,
  address       TEXT    NOT NULL,
  notes         TEXT,
  subtotal      INTEGER NOT NULL,
  shipping      INTEGER NOT NULL,
  total         INTEGER NOT NULL,
  status        TEXT    NOT NULL DEFAULT 'new',
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE order_items (
  id               INTEGER PRIMARY KEY,
  order_id         INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id       INTEGER NOT NULL REFERENCES products(id),
  product_name     TEXT    NOT NULL,
  size             TEXT,
  unit_price       INTEGER NOT NULL,
  quantity         INTEGER NOT NULL
);

CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_order_items_order ON order_items(order_id);
