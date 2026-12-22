// End-to-end run in real headless Chrome over the DevTools protocol (no extra dependencies).
// Skipped when Chrome is not installed; set CHROME to point at another binary.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';

const chromeBin = process.env.CHROME || 'google-chrome';
const hasChrome = spawnSync(chromeBin, ['--version']).status === 0;
const root = new URL('..', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function startServer() {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.includes('..')) return res.writeHead(400).end();
    try {
      const body = await readFile(join(root, path.endsWith('/') ? path + 'index.html' : path));
      res.writeHead(200, { 'content-type': types[extname(path) || '.html'] ?? 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return server;
}

async function openBrowser(width = 390, height = 844) {
  const chrome = spawn(chromeBin, ['--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=0',
    `--user-data-dir=${await mkdtemp(join(tmpdir(), 'cpr-e2e-'))}`, `--window-size=${width},${height}`, '--autoplay-policy=no-user-gesture-required', 'about:blank'],
  { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    chrome.stderr.on('data', d => { buf += d; const m = buf.match(/ws:\/\/\S+/); if (m) resolve(m[0]); });
    setTimeout(() => reject(new Error('chrome did not start')), 15000);
  });
  const ws = new WebSocket(wsUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map(), errors = [];
  ws.addEventListener('message', ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    else if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
  });
  const send = (method, params = {}, sessionId) => new Promise(resolve => {
    pending.set(++id, resolve);
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
  const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
  const page = (method, params) => send(method, params, sessionId);
  await page('Runtime.enable');
  await page('Page.enable');
  const evaluate = async expression => {
    const { result } = await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? 'evaluate failed');
    return result.result.value;
  };
  return { page, send, evaluate, errors, close: () => { ws.close(); chrome.kill(); } };
}

test('full rescue flow in a real browser', { skip: !hasChrome && 'Chrome not installed', timeout: 60000 }, async t => {
  const server = process.env.E2E_URL ? null : await startServer();
  const base = process.env.E2E_URL ?? `http://127.0.0.1:${server.address().port}/`;
  const browser = await openBrowser();
  t.after(() => { browser.close(); server?.close(); });
  const { page, send, evaluate, errors } = browser;
  const text = sel => evaluate(`document.querySelector(${JSON.stringify(sel)}).textContent`);
  const click = sel => evaluate(`window.confirm = () => true; document.querySelector(${JSON.stringify(sel)}).click()`);
  const visible = sel => evaluate(`!document.querySelector(${JSON.stringify(sel)}).closest('[hidden]')`);

  // Record when each beep is scheduled on the audio clock.
  await page('Page.addScriptToEvaluateOnNewDocument', { source: `window.__beeps = []; window.__csp = [];
    document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) { window.__beeps.push({ when, freq: this.frequency.value }); return start.call(this, when); };` });
  await page('Page.navigate', { url: `${base}?lang=vi` });
  await sleep(1200);
  assert.equal(await text('#start'), 'Bắt đầu ép tim');
  assert.equal(await text('#count'), '0');

  // Compressions at 110/min: about 4 beats in 2 seconds.
  await click('#start');
  await sleep(2100);
  const beats = Number(await text('#count'));
  assert.ok(beats >= 3 && beats <= 5, `count after 2.1 s was ${beats}`);
  assert.equal(await text('#start'), 'Dừng');
  // Beeps are scheduled ahead at the exact 110/min spacing (545 ms), not per frame.
  const beeps = await evaluate('window.__beeps.filter(b => b.freq === 880)');
  assert.ok(beeps.length >= 5, `scheduled ${beeps.length} beeps`);
  for (let i = 1; i < beeps.length; i++) assert.ok(Math.abs(beeps[i].when - beeps[i - 1].when - 60 / 110) < 0.002, 'even spacing');

  // AED analysis pauses the compression clock and blocks hands-on.
  await evaluate(`location.hash = '#aed'`);
  await sleep(200);
  assert.ok(await visible('#mini'), 'mini status bar shows while CPR runs on another tab');
  await click('#aed-arrived');
  await click('#aed-analyze');
  const pausedAt = await text('#time');
  assert.ok(await visible('#aed-analyzing'));
  await sleep(1300);
  assert.equal(await text('#time'), pausedAt, 'clock stopped during analysis');

  // Shock, then compressions restart from 1.
  await click('#aed-shock');
  await sleep(300);
  assert.equal(await text('#shocks'), '1');
  assert.equal(await visible('#aed-analyzing'), false);
  await evaluate(`location.hash = '#cpr'`);
  await sleep(250);
  assert.ok(Number(await text('#count')) <= 2);

  // Two minutes later (clock jumped ahead) the swap reminder shows and is logged.
  await evaluate(`{ const orig = performance.now.bind(performance); performance.now = () => orig() + 120000; }`);
  await sleep(600);
  assert.ok(await visible('#swap'), 'swap reminder after 2 minutes');

  // Ending the rescue shows the handover log, kept across reloads.
  await click('#end');
  await sleep(300);
  assert.equal(await evaluate('location.hash'), '#more');
  const log = await text('#log-text');
  for (const part of ['Người lớn', 'AED đến lúc', 'Số lần sốc điện: 1', 'Đổi người ép: 1', 'Kết thúc lúc']) assert.ok(log.includes(part), `${part} in\n${log}`);
  await page('Page.reload');
  await sleep(1000);
  assert.ok((await text('#log-text')).includes('Số lần sốc điện: 1'), 'log persisted');

  // Language switch, then offline cache from the service worker.
  await click('#lang');
  assert.equal(await text('[data-tab=cpr] span'), 'CPR');

  // GPS location for the dispatcher (emulated fix in Hanoi).
  await send('Browser.grantPermissions', { permissions: ['geolocation'] });
  await page('Emulation.setGeolocationOverride', { latitude: 21.0285123, longitude: 105.8542456, accuracy: 9 });
  await click('#locate');
  await sleep(500);
  assert.equal(await text('#loc-coords'), '21.02851, 105.85425');
  assert.equal(await evaluate(`document.querySelector('#loc-map').href`), 'https://maps.google.com/?q=21.02851,105.85425');

  // First aid hub lists every topic.
  assert.equal(await evaluate(`document.querySelectorAll('#aid-topics details').length`), 6);

  // Quick check: safe, unresponsive, not breathing -> "start CPR now" starts compressions.
  await evaluate(`location.hash = '#check'`);
  await sleep(150);
  for (const id of ['#triage-yes', '#triage-no', '#triage-no']) await click(id);
  assert.match(await text('#triage-text'), /cardiac arrest/);
  await click('#triage-go');
  await sleep(300);
  assert.equal(await evaluate('location.hash'), '#cpr');
  assert.equal(await text('#start'), 'Stop');

  // Practice pad: taps every 500 ms read as 120 per minute, on rhythm.
  await evaluate(`location.hash = '#practice'`);
  await evaluate(`new Promise(done => { let n = 0; const pad = document.querySelector('#pad');
    const id = setInterval(() => { pad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
      if (++n === 8) { clearInterval(id); done(); } }, 500); })`);
  const rate = Number(await text('#pad-rate'));
  assert.ok(rate >= 115 && rate <= 125, `practice rate ${rate}`);
  assert.equal(await text('#pad-verdict'), 'Good rhythm');

  // A reload mid-rescue offers to continue with the time and log kept.
  await sleep(1300);
  await page('Page.reload');
  await sleep(1000);
  assert.ok(await visible('#restore'), 'restore prompt after reload');
  assert.equal(await visible('#start'), false);
  await click('#restore-continue');
  await sleep(300);
  assert.equal(await text('#start'), 'Dừng', '?lang=vi in the URL wins over the saved language');
  assert.ok(await text('#time') >= '00:01', 'compression time carried over');
  assert.ok((await evaluate(`JSON.parse(localStorage.getItem('cpr.log')).map(e => e.type).join()`)).startsWith('start,resume'));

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
  assert.equal(await evaluate(`document.querySelectorAll('#aid-topics details').length`), 6);
  await page('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

  // Printable poster renders its steps and drawings.
  await page('Page.navigate', { url: `${base}poster.html?lang=en` });
  await sleep(800);
  assert.equal(await evaluate(`document.querySelectorAll('ol li').length`), 4);
  assert.equal(await evaluate(`document.querySelectorAll('.arts svg').length`), 2);
  assert.deepEqual(await evaluate('window.__csp'), [], 'poster has no CSP violations');
  assert.deepEqual(errors, []);
});
