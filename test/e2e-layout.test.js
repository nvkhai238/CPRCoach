// Layout at common screen sizes in real headless Chrome. Skipped when Chrome is not installed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hasChrome, sleep, openApp } from '../tools/browser.mjs';

test('Start is fully visible above the tab bar and does not cover the ring', { skip: !hasChrome && 'Chrome not installed', timeout: 60000 }, async t => {
  const { base, page, evaluate, open, errors } = await openApp(t);

  for (const lang of ['vi', 'en']) {
    await open(`${base}?lang=${lang}`);
    for (const [width, height] of [[390, 844], [412, 915], [375, 667], [360, 640], [320, 568], [844, 390]]) {
      await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
      await sleep(100);
      const y = await evaluate(`(() => { const r = s => document.querySelector(s).getBoundingClientRect();
        return { start: r('#start').bottom, tabs: r('.tabs').top, ring: r('#ring').bottom, oval: r('#ring').height - r('#ring').width, top: r('#start').top }; })()`);
      assert.ok(y.start <= y.tabs, `${lang} ${width}x${height}: Start ends at ${y.start}, tabs begin at ${y.tabs}`);
      assert.ok(y.ring <= y.top, `${lang} ${width}x${height}: Start (${y.top}) covers the ring (${y.ring})`);
      assert.ok(Math.abs(y.oval) < 1, `${lang} ${width}x${height}: ring is ${y.oval}px taller than wide`);
    }
  }
  assert.deepEqual(errors, []);
});
