import test from 'node:test';
import assert from 'node:assert/strict';
import { questions, results, next, FIRST } from '../src/triage.js';
import { tapRate, verdict, score } from '../src/practice.js';
import { strings, languages } from '../src/i18n.js';

test('every triage path ends in a known result within a few questions', () => {
  const seen = new Set();
  const walk = (id, depth) => {
    assert.ok(depth < 6, 'no loops');
    seen.add(id);
    for (const answer of [true, false]) {
      const step = next(id, answer);
      if (step.result) assert.ok(step.result in results, step.result);
      else walk(step.question, depth + 1);
    }
  };
  walk(FIRST, 0);
  assert.deepEqual([...seen].sort(), Object.keys(questions).sort(), 'every question is reachable');
});

test('the key triage decisions match the guidelines', () => {
  assert.deepEqual(next('responsive', false), { question: 'breathing' });
  assert.deepEqual(next('breathing', false), { result: 'cpr' }, 'not breathing normally (or gasping) means CPR');
  assert.deepEqual(next('breathing', true), { result: 'recovery' });
  assert.deepEqual(next('choking', true), { result: 'choking' });
  assert.throws(() => next('nope', true));
});

test('every question and result has text in every language', () => {
  for (const lang of languages) {
    for (const id of Object.keys(questions)) assert.ok(strings[lang][`triage.q.${id}`], `${lang} triage.q.${id}`);
    for (const id of Object.keys(results)) assert.ok(strings[lang][`triage.r.${id}`], `${lang} triage.r.${id}`);
  }
});

const taps = (gap, n, start = 0) => Array.from({ length: n }, (_, i) => start + i * gap);

test('tap rate uses the median of recent taps and ignores one stray tap', () => {
  assert.equal(tapRate([0]), null);
  assert.equal(tapRate([0, 500]), null, 'needs at least two intervals');
  assert.equal(tapRate(taps(545, 10)), 110);
  const stray = taps(500, 8);
  stray.splice(4, 0, stray[3] + 90);
  assert.equal(tapRate(stray), 120);
  // A long pause starts a new burst; the old one does not count.
  assert.equal(tapRate([...taps(1000, 5), ...taps(500, 3, 9000)]), 120);
});

test('verdict and score follow the 100-120 range', () => {
  assert.deepEqual([verdict(null), verdict(90), verdict(100), verdict(120), verdict(130)], ['none', 'slow', 'good', 'good', 'fast']);
  assert.equal(score(taps(545, 11)), 1);
  assert.equal(score([...taps(545, 6), ...taps(400, 5, 545 * 5 + 400)]), 0.5);
  assert.equal(score([0]), 0);
});
