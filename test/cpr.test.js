import test from 'node:test';
import assert from 'node:assert/strict';
import { phaseAt, clock, BEAT_MS, BREATH_MS, RATE } from '../cpr.js';

test('rate stays inside the 100-120 per minute guideline', () => {
  assert.ok(RATE >= 100 && RATE <= 120);
  const beats = new Set();
  for (let ms = 0; ms < 60000; ms += 5) beats.add(phaseAt(ms, 'hands').beat);
  assert.equal(beats.size, RATE);
});

test('30:2 counts 1..30, then a breath pause under 10 s, then cycle 2', () => {
  assert.deepEqual([phaseAt(0, '30:2').count, phaseAt(0, '30:2').phase], [1, 'compress']);
  assert.equal(phaseAt(29.5 * BEAT_MS, '30:2').count, 30);
  const pause = phaseAt(30 * BEAT_MS + 10, '30:2');
  assert.equal(pause.phase, 'breathe');
  assert.ok(BREATH_MS < 10000);
  assert.equal(pause.breathLeft, 5);
  const next = phaseAt(30 * BEAT_MS + BREATH_MS + 1, '30:2');
  assert.deepEqual([next.phase, next.count, next.cycle], ['compress', 1, 2]);
});

test('beat index changes once per compression and never repeats across cycles', () => {
  const seen = [];
  for (let ms = 0; ms < 60000; ms += 3) {
    const p = phaseAt(ms, '30:2');
    if (p.phase === 'compress' && seen.at(-1) !== p.beat) seen.push(p.beat);
  }
  assert.equal(new Set(seen).size, seen.length);
  assert.deepEqual(seen.slice(0, 3), [0, 1, 2]);
});

test('hands-only never pauses; swap counter ticks every 2 minutes', () => {
  for (let ms = 0; ms < 300000; ms += 777) assert.equal(phaseAt(ms, 'hands').phase, 'compress');
  assert.equal(phaseAt(119999, 'hands').swaps, 0);
  assert.equal(phaseAt(120000, 'hands').swaps, 1);
  assert.equal(clock(125400), '02:05');
  assert.equal(clock(-5), '00:00');
});
