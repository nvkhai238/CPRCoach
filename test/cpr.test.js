import test from 'node:test';
import assert from 'node:assert/strict';
import { phaseAt, pauseReminders, clock, beatMs, clampRate, createTimer, BREATH_MS, DEFAULT_RATE } from '../src/cpr.js';

const beatsIn = (ms, opts) => {
  const beats = new Set();
  for (let t = 0; t < ms; t += 3) {
    const p = phaseAt(t, opts);
    if (p.phase === 'compress') beats.add(p.beat);
  }
  return beats.size;
};

test('rate is clamped to the 100-120 guideline and drives the beat', () => {
  assert.deepEqual([clampRate(80), clampRate(130), clampRate('x'), clampRate(104.6)], [100, 120, DEFAULT_RATE, 105]);
  assert.equal(beatsIn(60000, { ratio: 0, rate: 110 }), 110);
  assert.equal(beatsIn(60000, { ratio: 0, rate: 100 }), 100);
  assert.equal(beatMs(120), 500);
});

for (const ratio of [30, 15]) {
  test(`${ratio}:2 counts 1..${ratio}, pauses under 10 s for breaths, then starts cycle 2`, () => {
    const beat = beatMs(110);
    assert.deepEqual([phaseAt(0, { ratio }).count, phaseAt(0, { ratio }).phase], [1, 'compress']);
    assert.equal(phaseAt((ratio - 0.5) * beat, { ratio }).count, ratio);
    const pause = phaseAt(ratio * beat + 10, { ratio });
    assert.equal(pause.phase, 'breathe');
    assert.ok(BREATH_MS < 10000);
    assert.equal(pause.breathLeft, 5);
    const next = phaseAt(ratio * beat + BREATH_MS + 1, { ratio });
    assert.deepEqual([next.phase, next.count, next.cycle], ['compress', 1, 2]);
  });
}

test('beat index changes once per compression and never repeats across cycles', () => {
  const seen = [];
  for (let ms = 0; ms < 90000; ms += 3) {
    const p = phaseAt(ms, { ratio: 15 });
    if (p.phase === 'compress' && seen.at(-1) !== p.beat) seen.push(p.beat);
  }
  assert.equal(new Set(seen).size, seen.length);
  assert.deepEqual(seen.slice(0, 3), [0, 1, 2]);
});

test('hands-only never pauses; swap counter ticks every 2 minutes', () => {
  for (let ms = 0; ms < 300000; ms += 777) assert.equal(phaseAt(ms).phase, 'compress');
  assert.equal(phaseAt(119999).swaps, 0);
  assert.equal(phaseAt(120000).swaps, 1);
});

test('clock formats minutes and hours', () => {
  assert.deepEqual([clock(125400), clock(-5), clock(3723000)], ['02:05', '00:00', '1:02:03']);
});

test('timer excludes paused time (AED analysis)', () => {
  let now = 0;
  const timer = createTimer(() => now);
  timer.start(); now = 1000;
  timer.pause(); now = 9000;
  assert.equal(timer.elapsed, 1000);
  assert.equal(timer.running, false);
  timer.start(); now = 9500;
  assert.equal(timer.elapsed, 1500);
  timer.start();
  assert.equal(timer.elapsed, 1500, 'start while running is a no-op');
  timer.reset();
  assert.equal(timer.elapsed, 0);
  timer.reset(5000);
  assert.equal(timer.elapsed, 5000, 'resume a restored session from its saved time');
});

test('scheduled cues line up with phaseAt and do not repeat across windows', async () => {
  const { cues } = await import('../src/cpr.js');
  for (const ratio of [0, 30, 15]) {
    const opts = { ratio, rate: 113 };
    // Cues fetched in uneven windows equal cues fetched in one go.
    const whole = cues(0, 90000, opts);
    const parts = [];
    for (let t = 0; t < 90000; t += 1337) parts.push(...cues(t, Math.min(t + 1337, 90000), opts));
    assert.deepEqual(parts, whole, `ratio ${ratio}`);
    for (const { at, kind } of whole) {
      const p = phaseAt(at + 0.5, opts), before = phaseAt(at - 0.5, opts);
      if (kind === 'breathe') assert.equal(p.phase, 'breathe');
      else {
        assert.equal(p.phase, 'compress');
        assert.notEqual(p.beat, at ? before.beat : null, 'a new compression starts at each beat cue');
        assert.equal(kind === 'accent', ratio > 0 && p.count === 1);
      }
    }
  }
  assert.equal(cues(0, 60000, { ratio: 0, rate: 110 }).length, 110);
});

test('a pause is called out three times: every 10 s, or every 20 s while an AED analyses', () => {
  assert.deepEqual([9, 10, 19, 20, 30, 300].map(s => pauseReminders(s, false)), [0, 1, 1, 2, 3, 3]);
  assert.deepEqual([19, 20, 59, 60, 300].map(s => pauseReminders(s, true)), [0, 1, 2, 3, 3]);
});
