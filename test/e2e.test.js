// A rescue from start to handover log, in real headless Chrome. Skipped when Chrome is not installed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hasChrome, sleep, openApp } from '../tools/browser.mjs';

test('full rescue flow in a real browser', { skip: !hasChrome && 'Chrome not installed', timeout: 60000 }, async t => {
  const { base, page, evaluate, text, visible, errors } = await openApp(t);
  const click = sel => evaluate(`window.confirm = () => true; document.querySelector(${JSON.stringify(sel)}).click()`);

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

  assert.deepEqual(await evaluate('window.__csp'), [], 'no Content-Security-Policy violations');
  assert.deepEqual(errors, []);
});
