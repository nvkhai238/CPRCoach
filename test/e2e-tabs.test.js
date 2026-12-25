// Language, location, quick check, practice and continuing after a reload, in real headless Chrome. Skipped when Chrome is not installed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hasChrome, sleep, openApp } from '../tools/browser.mjs';
import { aidTopics } from '../src/protocols.js';

test('other tabs and an interrupted rescue', { skip: !hasChrome && 'Chrome not installed', timeout: 60000 }, async t => {
  const { base, page, send, evaluate, text, visible, errors } = await openApp(t);
  const click = sel => evaluate(`window.confirm = () => true; document.querySelector(${JSON.stringify(sel)}).click()`);

  await page('Page.navigate', { url: `${base}?lang=vi` });
  await sleep(1200);

  // Language switch.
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
  assert.equal(await evaluate(`document.querySelectorAll('#aid-topics details').length`), aidTopics.length);

  // Quick check: safe, unresponsive, not breathing -> "start CPR now" starts compressions.
  await evaluate(`location.hash = '#check'`);
  await sleep(150);
  for (const id of ['#triage-yes', '#triage-no', '#triage-no']) await click(id);
  assert.match(await text('#triage-text'), /cardiac arrest/);
  await click('#triage [data-start=infant]');
  await sleep(300);
  assert.equal(await evaluate('location.hash'), '#cpr');
  assert.equal(await text('#start'), 'Stop');
  assert.match(await text('#mode'), /Infant.*30 : 2/, 'started for the person chosen, not the last one used');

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
  assert.deepEqual(errors, []);
});
