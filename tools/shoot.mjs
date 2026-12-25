// Drive headless Chrome over the DevTools protocol: load a URL, press keys, take screenshots.
// Usage: node tools/shoot.mjs URL OUTDIR "Enter,wait:500,shot:select,KeyD,kd:KeyS,ku:KeyS,shot:x" [WxH]
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, script = 'wait:800,shot:page', size = '960x540'] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
mkdirSync(out, { recursive: true });
const chrome = spawn(process.env.CHROME || 'google-chrome', ['--headless=new', '--disable-gpu',
  '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'shoot-'))}`,
  `--window-size=${width},${height}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((resolve, reject) => {
  let buf = '';
  chrome.stderr.on('data', d => {
    buf += d;
    const m = buf.match(/ws:\/\/\S+/);
    if (m) resolve(m[0]);
  });
  setTimeout(() => reject(new Error('chrome did not start')), 15000).unref();
});
const browser = new WebSocket(wsUrl);
await new Promise(r => browser.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
const errors = [];
browser.addEventListener('message', ({ data }) => {
  const msg = JSON.parse(data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description);
  else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(JSON.stringify(msg.params.args));
});
const send = (method, params = {}, sessionId) => new Promise(resolve => {
  pending.set(++id, resolve);
  browser.send(JSON.stringify({ id, method, params, sessionId }));
});
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
const page = (method, params) => send(method, params, sessionId);
await page('Runtime.enable');
await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: Boolean(process.env.TOUCH) });
if (process.env.TOUCH) {
  // Make (pointer: coarse) match so the touch controls appear.
  await page('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page('Emulation.setEmitTouchEventsForMouse', { enabled: true, configuration: 'mobile' });
}
await page('Page.navigate', { url });
await new Promise(r => setTimeout(r, 1200));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const keyInfo = code => {
  if (code === 'Enter') return { key: 'Enter', windowsVirtualKeyCode: 13 };
  if (code === 'Escape') return { key: 'Escape', windowsVirtualKeyCode: 27 };
  if (code.startsWith('Arrow')) return { key: code, windowsVirtualKeyCode: { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 }[code] };
  if (code.startsWith('Key')) return { key: code.slice(3).toLowerCase(), windowsVirtualKeyCode: code.charCodeAt(3) };
  return { key: code };
};
for (const step of script.split(',')) {
  const [op, arg] = step.split(':');
  if (op === 'wait') await sleep(Number(arg));
  else if (op === 'shot') {
    const { result } = await page('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(out, `${arg}.png`), Buffer.from(result.data, 'base64'));
  } else if (op === 'kd' || op === 'ku') {
    // Hold or release a key, for chords and command inputs: kd:KeyS,kd:KeyA,ku:KeyS,...
    await page('Input.dispatchKeyEvent', { type: op === 'kd' ? 'keyDown' : 'keyUp', code: arg, ...keyInfo(arg) });
    await sleep(34);
  } else if (op === 'click' || op === 'go') {
    // click:#id clicks an element (confirm dialogs auto-accept); go:#hash changes the view.
    const expression = op === 'go' ? `location.hash = ${JSON.stringify(arg)}`
      : `window.confirm = () => true; document.querySelector(${JSON.stringify(arg)}).click()`;
    await page('Runtime.evaluate', { expression, userGesture: true });
    await sleep(200);
  } else if (op === 'light') {
    // Emulate a phone in light mode (prefers-color-scheme: light).
    await page('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
    await sleep(100);
  } else if (op === 'tap') {
    // tap:#id sends a pointerdown with no delay after it, for rhythm practice.
    await page('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(arg)}).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))` });
  } else if (op === 'full') {
    // Full-page screenshot, for long guide pages.
    const { result: { cssContentSize: { height: h } } } = await page('Page.getLayoutMetrics');
    const { result } = await page('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.ceil(h), scale: 1 } });
    writeFileSync(join(out, `${arg}.png`), Buffer.from(result.data, 'base64'));
  } else if (op === 'hold') {
    const [code, ms] = arg.split('~');
    await page('Input.dispatchKeyEvent', { type: 'keyDown', code, ...keyInfo(code) });
    await sleep(Number(ms || 300));
    await page('Input.dispatchKeyEvent', { type: 'keyUp', code, ...keyInfo(code) });
  } else {
    await page('Input.dispatchKeyEvent', { type: 'keyDown', code: op, ...keyInfo(op) });
    await sleep(40);
    await page('Input.dispatchKeyEvent', { type: 'keyUp', code: op, ...keyInfo(op) });
    await sleep(150);
  }
}
console.log(errors.length ? 'PAGE ERRORS:\n' + errors.join('\n') : 'no page errors');
browser.close();
chrome.kill();
