// Shared by the end-to-end tests: a static server and headless Chrome over the DevTools
// protocol (no extra dependencies). Set CHROME to point at another binary.
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';

const chromeBin = process.env.CHROME || 'google-chrome';
export const hasChrome = spawnSync(chromeBin, ['--version']).status === 0;
const root = new URL('..', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
export const sleep = ms => new Promise(r => setTimeout(r, ms));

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
    setTimeout(() => reject(new Error('chrome did not start')), 15000).unref();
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
  const el = sel => `document.querySelector(${JSON.stringify(sel)})`;
  const text = sel => evaluate(`${el(sel)}.textContent`);
  const click = sel => evaluate(`${el(sel)}.click()`);
  const visible = sel => evaluate(`!${el(sel)}.closest('[hidden]')`);
  const open = async url => { await page('Page.navigate', { url }); await sleep(600); };
  return { page, send, evaluate, text, click, visible, open, errors, close: () => { ws.close(); chrome.kill(); } };
}

/** The app in a fresh browser, closed after test `t`. E2E_URL runs against a deployed copy. */
export async function openApp(t) {
  const server = process.env.E2E_URL ? null : await startServer();
  const base = process.env.E2E_URL ?? `http://127.0.0.1:${server.address().port}/`;
  const browser = await openBrowser();
  t.after(() => { browser.close(); server?.close(); });
  // Record when each beep is scheduled on the audio clock, and any CSP violation.
  await browser.page('Page.addScriptToEvaluateOnNewDocument', { source: `window.__beeps = []; window.__csp = [];
    document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) { window.__beeps.push({ when, freq: this.frequency.value }); return start.call(this, when); };` });
  return { base, ...browser };
}
