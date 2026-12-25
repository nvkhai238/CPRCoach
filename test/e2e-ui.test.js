// Folding choices, AED buttons and the rescue log in real headless Chrome. Skipped when Chrome is not installed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hasChrome, sleep, openApp } from '../tools/browser.mjs';

test('CPR screen states and rescue log', { skip: !hasChrome && 'Chrome not installed', timeout: 60000 }, async t => {
  const { base, evaluate, text, click, visible, open, errors } = await openApp(t);

  await t.test('while CPR runs, the choices fold into one line that can reopen them', async () => {
    await open(`${base}?lang=vi`);
    assert.ok(await visible('#patients'));
    assert.equal(await visible('#mode'), false);
    await evaluate(`Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } })`);
    await click('#start');
    assert.equal(await evaluate('navigator.audioSession.type'), 'playback', 'iPhone silent switch does not mute beeps');
    assert.equal(await visible('#patients'), false, 'choices folded');
    assert.match(await text('#mode'), /Người lớn.*Chỉ ép tim/);
    await click('#mode');
    assert.ok(await visible('#patients'), 'reopened');
    assert.equal(await evaluate(`document.querySelector('#mode').getAttribute('aria-expanded')`), 'true');
    await click('[data-patient=child]');
    assert.match(await text('#mode'), /Trẻ em.*30 ép/);
    assert.ok(await visible('#ratios'), 'stays open so the method can be changed too');
  });

  await t.test('a pause counts the seconds without compressions and is called out at 10 s', async () => {
    await click('#start');
    assert.equal(await text('#count'), '0');
    await evaluate(`{ window.__now = performance.now.bind(performance); performance.now = () => window.__now() + 10000; }`);
    await sleep(500);
    assert.match(await text('#count'), /^1\d$/);
    assert.match(await text('#live'), /1\d giây/);
    await evaluate(`location.hash = '#aed'`);
    await sleep(100);
    assert.match(await text('#mini-btn'), /tạm dừng.*1\d/);
    await evaluate(`location.hash = '#cpr'`);
    await click('#start');
    await sleep(100);
    assert.ok(Number(await text('#count')) <= 2, 'counting compressions again');
    assert.match(await text('#swap-in'), /^01:5\d$/, 'countdown to the next swap');
    await click('#start');
    await click('[data-view=choking] [data-start=child]');
    assert.equal(await text('#start'), 'Dừng', 'a paused rescue resumes from a Start CPR button');
  });

  await t.test('AED buttons only show during a rescue', async () => {
    await evaluate(`location.hash = '#aed'`);
    await sleep(100);
    assert.ok(await visible('#aed-arrived'));
    await evaluate(`window.confirm = () => true`);
    await click('#end');
    await evaluate(`location.hash = '#aed'`);
    await sleep(100);
    assert.equal(await visible('#aed-arrived'), false);
  });

  await t.test('starting again keeps the previous rescue log, across reloads', async () => {
    assert.equal(await visible('#log-prev'), false, 'only one rescue so far');
    await evaluate(`location.hash = '#cpr'`);
    await click('#start');
    await click('#end');
    assert.match(await text('#log-prev-text'), /Trẻ em/, 'the first rescue, which switched to a child');
    assert.doesNotMatch(await text('#log-text'), /đổi sang/, 'the second rescue has no change of patient');
    await open(`${base}?lang=vi#more`);
    assert.ok(await visible('#log-prev'));
    await evaluate(`navigator.share = async data => { window.__shared = data.text; }`);
    await click('#log-share');
    assert.equal((await evaluate('window.__shared')).match(/Bắt đầu ép tim lúc/g).length, 2, 'both logs are shared');
  });

  await t.test('clearing the log asks first', async () => {
    await evaluate(`window.confirm = () => false`);
    await click('#log-clear');
    assert.match(await text('#log-text'), /Bắt đầu ép tim lúc/, 'cancelled');
    await evaluate(`window.confirm = () => true`);
    await click('#log-clear');
    assert.equal(await text('#log-text'), 'Chưa có nhật ký.');
    assert.equal(await visible('#log-prev'), false);
  });

  assert.deepEqual(errors, []);
});
