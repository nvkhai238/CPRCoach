import test from 'node:test';
import assert from 'node:assert/strict';
import { strings, translator, languages } from '../src/i18n.js';
import { patients, ratiosFor, pickRatio } from '../src/protocols.js';
import { createLog, summary, unfinished } from '../src/log.js';
import { clock } from '../src/cpr.js';

test('every language has every key, with the same list lengths and placeholders', () => {
  const keys = Object.keys(strings.vi).sort();
  for (const lang of languages) {
    assert.deepEqual(Object.keys(strings[lang]).sort(), keys, lang);
    for (const key of keys) {
      const [a, b] = [strings.vi[key], strings[lang][key]];
      assert.equal(Array.isArray(a), Array.isArray(b), key);
      if (Array.isArray(a)) assert.equal(a.length, b.length, key);
      else assert.deepEqual(b.match(/\{\w+\}/g) ?? [], a.match(/\{\w+\}/g) ?? [], key);
    }
  }
});

test('translator fills placeholders and falls back safely', () => {
  const t = translator('en');
  assert.equal(t('settings.rate', { rate: 110 }), 'Compression rate: 110 per minute');
  assert.equal(translator('xx')('nav.cpr'), 'Ép tim');
  assert.equal(t('missing.key'), 'missing.key');
  assert.ok(Array.isArray(t('aed.steps')));
});

test('every patient group has a technique, depth and label in both languages', () => {
  for (const lang of languages) {
    const t = translator(lang);
    for (const p of Object.keys(patients)) {
      for (const key of [`patient.${p}`, `depth.${p}`, `how.${p}`]) assert.notEqual(t(key), key);
      for (const r of ratiosFor(p)) assert.notEqual(t(`ratio.${r}`), `ratio.${r}`);
    }
  }
});

test('ratios: adults default to hands-only, children and infants to 30:2', () => {
  assert.equal(pickRatio('adult', 15), 0, '15:2 is not an adult option');
  assert.equal(pickRatio('child', 15), 15);
  assert.equal(pickRatio('infant', 99), 30);
  assert.equal(pickRatio('unknown', 30), 30);
});

test('rescue log summary lists start, compression time, AED and shocks', () => {
  let now = new Date(2026, 11, 22, 14, 5).getTime();
  const log = createLog(() => now);
  log.add('start', { patient: 'adult', ratio: 0 });
  now += 3 * 60000; log.add('aed');
  now += 60000; log.add('shock');
  now += 120000; log.add('shock');
  log.add('swap');
  log.add('mode', { patient: 'adult', ratio: 30 });
  now += 60000; log.add('stop');
  const text = summary(log.events, { t: translator('vi'), activeMs: 7 * 60000, clock });
  for (const part of ['14:05', 'Người lớn', 'Chỉ ép tim', '07:00', 'AED đến lúc 14:08', 'Số lần sốc điện: 2 (14:09, 14:11)', 'Đổi người ép: 1', 'Lúc 14:11 đổi sang: Người lớn, 30 ép : 2 thổi', 'Kết thúc lúc 14:12'])
    assert.ok(text.includes(part), `missing "${part}" in\n${text}`);
  assert.equal(summary([], { t: translator('en'), activeMs: 0, clock }), 'No log yet.');
  assert.equal(log.count('shock'), 2);
});

test('every first aid topic has a title and steps in every language', async () => {
  const { aidTopics } = await import('../src/protocols.js');
  for (const lang of languages) {
    for (const id of aidTopics) {
      assert.equal(typeof strings[lang][`aid.${id}.title`], 'string', `${lang} aid.${id}.title`);
      assert.ok(strings[lang][`aid.${id}.steps`]?.length >= 3, `${lang} aid.${id}.steps`);
    }
  }
});

test('a started rescue without a stop event is unfinished', () => {
  assert.equal(unfinished([]), false);
  assert.equal(unfinished([{ type: 'start' }, { type: 'shock' }]), true);
  assert.equal(unfinished([{ type: 'start' }, { type: 'stop' }]), false);
});

test('translated text only uses <b> markup, since it is inserted as HTML', () => {
  for (const lang of languages) {
    for (const [key, value] of Object.entries(strings[lang])) {
      for (const text of [value].flat()) {
        const tags = text.match(/<[^>]*>/g) ?? [];
        assert.ok(tags.every(tag => tag === '<b>' || tag === '</b>'), `${lang} ${key}: ${tags}`);
      }
    }
  }
});
