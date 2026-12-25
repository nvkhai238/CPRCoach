// Service worker cache and the printable poster, in real headless Chrome. Skipped when Chrome is not installed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hasChrome, sleep, openApp } from '../tools/browser.mjs';
import { aidTopics } from '../src/protocols.js';

test('offline reload and poster', { skip: !hasChrome && 'Chrome not installed', timeout: 60000 }, async t => {
  const { base, page, evaluate, text, errors } = await openApp(t);

  await page('Page.navigate', { url: `${base}?lang=vi` });
  await sleep(1200);
  assert.deepEqual(await evaluate('window.__csp'), [], 'no Content-Security-Policy violations');
  const cachedFiles = await evaluate(`navigator.serviceWorker.ready
    .then(() => caches.keys()).then(keys => caches.open(keys[0])).then(c => c.keys()).then(r => r.length)`);
  assert.ok(cachedFiles >= 14, `cached ${cachedFiles} files`);

  // With the network cut, a reload still serves the whole app from the service worker.
  await page('Network.enable');
  await page('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await page('Page.reload');
  await sleep(1200);
  assert.ok((await text('#start')).length > 0, 'app renders offline');
  assert.equal(await evaluate(`document.querySelectorAll('#aid-topics details').length`), aidTopics.length);
  await page('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

  // Printable poster renders its steps and drawings.
  await page('Page.navigate', { url: `${base}poster.html?lang=en` });
  await sleep(800);
  assert.equal(await evaluate(`document.querySelectorAll('ol li').length`), 4);
  assert.equal(await evaluate(`document.querySelectorAll('.arts svg').length`), 2);
  assert.deepEqual(await evaluate('window.__csp'), [], 'poster has no CSP violations');
  assert.deepEqual(errors, []);
});
