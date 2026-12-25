import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createHash } from 'node:crypto';

const root = new URL('..', import.meta.url).pathname;
const sw = readFileSync(root + 'sw.js', 'utf8');
const cached = [...sw.match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);

test('every cached file exists', () => {
  for (const f of cached) if (f !== './') assert.ok(existsSync(root + f), f);
});

test('every app module, icon and page asset is cached for offline use', () => {
  const needed = readdirSync(root + 'src').map(f => 'src/' + f);
  const html = readFileSync(root + 'index.html', 'utf8');
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"#:]+)"/g)) needed.push(ref);
  const manifest = JSON.parse(readFileSync(root + 'manifest.webmanifest', 'utf8'));
  for (const icon of manifest.icons) needed.push(icon.src);
  for (const f of needed) assert.ok(cached.includes(f), `${f} missing from sw.js FILES`);
});

// Runs sw.js with stand-ins for the browser's cache and network, and returns its handlers.
function loadWorker({ cache, fetch }) {
  const handlers = {};
  const caches = { open: async () => cache, keys: async () => [], delete: async () => true };
  const self = { addEventListener: (type, fn) => { handlers[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  class Request { constructor(url, init) { Object.assign(this, { url, ...init }); } }
  runInNewContext(sw, { self, caches, fetch, Request, URL, location: { origin: 'https://app.test' } });
  return handlers;
}

test('install skips the HTTP cache, so a new version never stores old files', async () => {
  let added, done;
  const { install } = loadWorker({ cache: { addAll: async list => { added = list; } } });
  install({ waitUntil: p => { done = p; } });
  await done;
  assert.equal(added.length, cached.length);
  assert.ok(added.every(r => r.cache === 'reload'));
});

test('a cached file is served as is, so files of two versions never mix', async () => {
  let fetched = 0, response;
  const { fetch: handler } = loadWorker({ cache: { match: async () => 'cached copy' }, fetch: async () => { fetched++; return { ok: true, clone() {} }; } });
  handler({ request: { method: 'GET', url: 'https://app.test/src/app.js' }, respondWith: p => { response = p; } });
  assert.equal(await response, 'cached copy');
  assert.equal(fetched, 0);
});

test('VERSION matches the cached files, so installed copies always update', () => {
  const hash = createHash('sha256');
  for (const f of cached) if (f !== './') hash.update(readFileSync(root + f));
  const expected = `cpr-coach-${hash.digest('hex').slice(0, 12)}`;
  assert.equal(sw.match(/const VERSION = '([^']+)'/)[1], expected, `set VERSION in sw.js to '${expected}'`);
});
