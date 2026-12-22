import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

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
