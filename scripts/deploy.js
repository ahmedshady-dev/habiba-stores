// Publish public/ to beacon.host.
//
//   BEACON_API_KEY=chk_... npm run deploy
//   BEACON_API_KEY=chk_... npm run deploy -- habiba-stores
//
// Uses beacon.host's documented three-call flow: create the site with a file
// manifest, upload the files that are still pending, then finalize the version.
// Node 18+, no dependencies. The key is never printed.

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { rootDir } from '../src/db.js';

const API = 'https://beacon.host';
const SLUG = process.argv[2] || 'habiba-stores';
const publicDir = path.join(rootDir, 'public');
const CLIENT = 'habiba-stores/1.0';

function readKey() {
  if (process.env.BEACON_API_KEY) return process.env.BEACON_API_KEY.trim();
  const configPath = path.join(os.homedir(), '.config', 'beacon', 'config.json');
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    if (config.apiKey) return config.apiKey;
  }
  throw new Error('No Beacon API key. Set BEACON_API_KEY or write ~/.config/beacon/config.json.');
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.ico': 'image/x-icon',
};

function walk(dir, base = '') {
  const entries = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) entries.push(...walk(full, rel));
    else entries.push({ rel, full });
  }
  return entries;
}

async function api(method, pathname, body, key) {
  const response = await fetch(API + pathname, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      'X-Beacon-Client': CLIENT,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (!response.ok) {
    throw new Error(`${method} ${pathname} -> ${response.status}: ${data.error || text.slice(0, 200)}`);
  }
  return data;
}

async function main() {
  const key = readKey();
  const files = walk(publicDir).map((file) => {
    const bytes = fs.readFileSync(file.full);
    return {
      ...file,
      bytes,
      size: bytes.length,
      contentType: TYPES[path.extname(file.rel)] || 'application/octet-stream',
      hash: `sha256:${crypto.createHash('sha256').update(bytes).digest('hex')}`,
    };
  });

  console.log(`Publishing ${files.length} files to ${SLUG}.beacon.host (${(files.reduce((s, f) => s + f.size, 0) / 1024 / 1024).toFixed(1)} MB)`);

  const manifest = files.map(({ rel, size, contentType, hash }) => ({ path: rel, size, contentType, hash }));

  let created;
  try {
    created = await api('POST', '/v1/sites', { slug: SLUG, files: manifest }, key);
  } catch (error) {
    if (!/409/.test(error.message)) throw error;
    console.log('Site exists, publishing a new version.');
    created = await api('POST', `/v1/sites/${SLUG}/versions`, { files: manifest }, key);
  }

  const pending = (created.uploads && created.uploads.pending) || [];
  const byPath = new Map(files.map((file) => [file.rel, file]));
  let sent = 0;

  for (const upload of pending) {
    const file = byPath.get(upload.path);
    if (!file) continue;
    const response = await fetch(upload.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': upload.contentType || file.contentType },
      body: file.bytes,
    });
    if (!response.ok) throw new Error(`Upload ${upload.path} -> ${response.status}`);
    sent += 1;
    process.stdout.write(`\r  uploaded ${sent}/${pending.length}`);
  }
  if (pending.length) process.stdout.write('\n');

  const finalized = await api('POST', created.version.finalizeUrl, {}, key);
  const site = finalized.site || created.site;

  console.log(`\nLive: ${site.url}`);
  console.log(`Version: ${(finalized.version && finalized.version.id) || created.version.id}`);
  return site.url;
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
