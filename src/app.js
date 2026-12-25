import { phaseAt, cues, clock, pauseReminders, clampRate, createTimer, beatMs, DEFAULT_RATE, SWAP_MS } from './cpr.js';
import { FIRST, next, results } from './triage.js';
import { tapRate, verdict, score } from './practice.js';
import { locate } from './location.js';
import { patients, ratiosFor, pickRatio, aidTopics } from './protocols.js';
import { createLog, summary, unfinished, earlier, timeOfDay } from './log.js';
import { translator, languages } from './i18n.js';
import { handArt, padsArt, recoveryArt } from './art.js';

const $ = id => document.getElementById(id);
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: keep in memory only */ } }
};

const params = new URLSearchParams(location.search);
const defaults = { lang: /^vi\b/.test(navigator.language || 'vi') ? 'vi' : 'en', rate: DEFAULT_RATE, sound: true, voice: true, vibrate: true, patient: 'adult', ratio: 0 };
const settings = { ...defaults, ...store.get('cpr.settings', {}) };
if (params.get('lang')) settings.lang = params.get('lang');
if (!languages.includes(settings.lang)) settings.lang = 'vi';
settings.rate = clampRate(settings.rate);
settings.ratio = pickRatio(settings.patient, settings.ratio);
let t = translator(settings.lang);
const saveSettings = () => store.set('cpr.settings', settings);

// A session lasts from Start to End rescue; the timer only runs while compressions do.
const timer = createTimer(() => performance.now());
const log = createLog();
log.events.push(...store.get('cpr.log', []));
let activeMs = store.get('cpr.activeMs', 0);
let previous = store.get('cpr.previous', []);
let choosing = false; // patient and method choices reopened during a rescue
const session = { on: false, analyzing: false, base: 0, lastBeat: null, lastPhase: null, swaps: 0, wake: null, pausedAt: null, pausedFor: 0, reminded: 0 };
let audio = null;

function record(type, details) {
  log.add(type, details);
  store.set('cpr.log', log.events);
  store.set('cpr.activeMs', timer.elapsed);
  store.set('cpr.lastSeen', Date.now());
  renderLog();
}

// ---------- output: sound, voice, vibration ----------

function beep(freq = 880, length = 0.06, at = audio?.currentTime) {
  if (!audio || !settings.sound) return null;
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.35, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length);
  return osc;
}

// Beeps are scheduled up to 1.5 s ahead on the audio clock rather than fired per frame:
// the rhythm stays exact, and keeps going while the page is hidden (for example during the
// 115 call), where animation frames stop but audible pages keep their timers.
const AHEAD_MS = 1500;
const sched = { until: 0, nodes: new Set(), id: null, origin: null };
const toneFor = { beat: [880, 0.06], accent: [1175, 0.06], breathe: [523, 0.25] };

function schedule() {
  // Wait until the audio clock runs (it starts a moment after the tap) so the anchor is right.
  if (!audio || audio.state !== 'running' || !audio.currentTime || !settings.sound || !session.on || !timer.running) return;
  const now = timer.elapsed - session.base, horizon = now + AHEAD_MS;
  // Audio time of count 0. Anchored once so beeps stay evenly spaced; re-anchored only if
  // the audio and page clocks drift apart by more than 50 ms.
  const origin = audio.currentTime - now / 1000;
  if (sched.origin === null || Math.abs(origin - sched.origin) > 0.05) sched.origin = origin;
  for (const cue of cues(Math.max(sched.until, now), horizon, opts())) {
    const osc = beep(...toneFor[cue.kind], Math.max(audio.currentTime, sched.origin + cue.at / 1000));
    if (!osc) continue;
    sched.nodes.add(osc);
    osc.onended = () => sched.nodes.delete(osc);
  }
  sched.until = horizon;
}

function cancelBeeps() {
  for (const osc of sched.nodes) { try { osc.stop(); } catch { /* already stopped */ } }
  sched.nodes.clear();
  sched.until = 0;
  sched.origin = null;
}

// A voice for the current language, or null. An English voice reading Vietnamese text is
// unintelligible, so without a matching voice we stay silent (beeps and text still work).
// Returns undefined while the voice list has not loaded yet.
function voiceFor(lang) {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  if (!voices.length) return undefined;
  return voices.find(v => v.lang.toLowerCase().replace('_', '-').startsWith(lang)) ?? null;
}
window.speechSynthesis?.addEventListener?.('voiceschanged', () => renderVoiceNote());
function renderVoiceNote() { $('voice-note').hidden = voiceFor(settings.lang) !== null; }

function say(key, vars) {
  const text = t(key, vars);
  $('live').textContent = text;
  const synth = window.speechSynthesis;
  const voice = voiceFor(settings.lang);
  if (!synth || !settings.voice || voice === null) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = settings.lang === 'vi' ? 'vi-VN' : 'en-US';
  u.rate = 1.1;
  synth.speak(u);
}

const buzz = pattern => { if (settings.vibrate) navigator.vibrate?.(pattern); };

async function keepAwake() {
  try { session.wake = await navigator.wakeLock?.request('screen'); } catch { session.wake = null; }
}
document.addEventListener('visibilitychange', () => {
  if (session.on && document.visibilityState === 'visible') keepAwake();
});

// ---------- CPR session ----------

const opts = () => ({ ratio: settings.ratio, rate: settings.rate });
// Restart the count from 1 (after a ratio or rate change, or after AED analysis) without
// touching total compression time or the 2-minute swap timer.
const rebase = () => { cancelBeeps(); session.base = timer.elapsed; session.lastBeat = null; session.lastPhase = null; schedule(); };

// Only one animation loop may run, or a quick pause/resume would double every beep.
let looping = false;
function run() {
  timer.start();
  Object.assign(session, { pausedAt: null, pausedFor: 0, reminded: 0 });
  if (!looping) { looping = true; requestAnimationFrame(tick); }
  schedule();
  sched.id ??= setInterval(() => { schedule(); checkSwap(); checkPause(); persistActive(); }, 250);
}

function halt() {
  timer.pause();
  cancelBeeps();
  session.pausedAt ??= performance.now();
}

// Blood stops flowing when compressions stop, so a pause counts up on screen and is called out.
// This also catches a forgotten "Shock given" or "No shock" after the AED has finished.
function checkPause() {
  if (!session.on || timer.running) return;
  const seconds = Math.floor((performance.now() - session.pausedAt) / 1000);
  if (seconds === session.pausedFor) return;
  session.pausedFor = seconds;
  $('count').textContent = String(seconds);
  renderMini();
  const due = pauseReminders(seconds, session.analyzing);
  if (due <= session.reminded) return;
  session.reminded = due;
  say(session.analyzing ? 'say.stillAnalyzing' : 'say.paused', { s: seconds });
  buzz([200, 100, 200]);
}

// Save compression time about once a second, so a reload can restore it.
let savedSecond = -1;
function persistActive() {
  const second = Math.floor(timer.elapsed / 1000);
  if (!session.on || second === savedSecond) return;
  savedSecond = second;
  store.set('cpr.activeMs', timer.elapsed);
  store.set('cpr.lastSeen', Date.now());
}

// Only offer to continue a rescue that was active within the last hour.
const restorable = () => !session.on && unfinished(log.events) && Date.now() - store.get('cpr.lastSeen', 0) < 3600000;

// Runs from the interval rather than the animation frame, so the reminder still plays while
// the page is hidden.
function checkSwap() {
  if (!session.on || !timer.running) return;
  const swaps = Math.floor(timer.elapsed / SWAP_MS);
  if (swaps <= session.swaps) return;
  session.swaps = swaps;
  record('swap');
  $('swap').hidden = false;
  say('say.swap');
  setTimeout(() => { $('swap').hidden = true; }, 15000);
}

// Audio can only start from a user gesture, so every entry point calls this first.
function ensureAudio() {
  // On an iPhone the silent switch would otherwise mute the beeps.
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
}

function startSession() {
  ensureAudio();
  stopPracticeBeat();
  previous = earlier(previous, { events: [...log.events], activeMs });
  store.set('cpr.previous', previous);
  choosing = false;
  log.clear();
  timer.reset();
  Object.assign(session, { on: true, analyzing: false, base: 0, lastBeat: null, lastPhase: null, swaps: 0 });
  record('start', { patient: settings.patient, ratio: settings.ratio });
  keepAwake();
  say('say.start');
  run();
  render();
}

function pauseSession() {
  halt();
  record('pause');
  window.speechSynthesis?.cancel();
  render();
}

function resumeSession() {
  audio?.resume();
  session.analyzing = false;
  rebase();
  record('resume');
  say('say.resume');
  run();
  render();
}

function endSession() {
  if (!confirm(t('cpr.endConfirm'))) return;
  timer.pause();
  cancelBeeps();
  clearInterval(sched.id);
  sched.id = null;
  record('stop');
  activeMs = timer.elapsed;
  Object.assign(session, { on: false, analyzing: false });
  session.wake?.release?.();
  window.speechSynthesis?.cancel();
  location.hash = '#more';
  render();
}

// A rescue interrupted by a reload or the browser being closed can carry on where it was.
function continueSession() {
  ensureAudio();
  timer.reset(activeMs);
  Object.assign(session, { on: true, analyzing: false, base: activeMs, lastBeat: null, lastPhase: null, swaps: Math.floor(activeMs / SWAP_MS) });
  record('resume');
  keepAwake();
  say('say.resume');
  run();
  render();
}
$('restore-continue').onclick = continueSession;
$('restore-end').onclick = () => {
  record('stop');
  store.set('cpr.activeMs', activeMs);
  location.hash = '#more';
  render();
};

$('start').onclick = () => (!session.on ? startSession() : timer.running ? pauseSession() : resumeSession());
$('end').onclick = endSession;
$('mini-btn').onclick = () => { location.hash = '#cpr'; };

function tick() {
  if (!session.on || !timer.running) { looping = false; return; }
  const elapsed = timer.elapsed;
  const p = phaseAt(elapsed - session.base, opts());
  $('time').textContent = clock(elapsed);
  $('swap-in').textContent = clock(SWAP_MS - elapsed % SWAP_MS);
  const ring = $('ring');
  if (p.phase === 'compress') {
    if (p.beat !== session.lastBeat) {
      session.lastBeat = p.beat;
      buzz(40);
      ring.classList.remove('pulse');
      void ring.offsetWidth;
      ring.classList.add('pulse');
    }
    $('count').textContent = String(p.count);
    $('cue').textContent = settings.ratio ? t('cpr.pushDepth', { depth: t('depth.' + settings.patient) }) : t('cpr.push');
    ring.classList.remove('breathe');
  } else {
    if (session.lastPhase !== 'breathe') { say('say.breathe'); buzz([120, 80, 120]); }
    $('count').textContent = String(p.breathLeft);
    $('cue').textContent = t('cpr.breathe');
    ring.classList.add('breathe');
  }
  session.lastPhase = p.phase;
  renderMini(p);
  requestAnimationFrame(tick);
}

// ---------- AED ----------

$('aed-arrived').onclick = () => { record('aed'); toast(t('aed.arrived')); };
$('aed-analyze').onclick = () => {
  halt();
  session.analyzing = true;
  record('analyze');
  say('say.analyze');
  buzz([300, 100, 300]);
  render();
};
const afterAnalysis = type => () => {
  record(type);
  session.analyzing = false;
  rebase();
  say('say.resume');
  run();
  render();
};
$('aed-shock').onclick = afterAnalysis('shock');
$('aed-noshock').onclick = afterAnalysis('noshock');

// "Start CPR for..." buttons on the quick check and choking screens, so that a rescue never
// starts with the patient group that happened to be used last.
for (const box of document.querySelectorAll('[data-start-for]')) {
  box.innerHTML = Object.keys(patients).map(p => `<button class="btn danger" type="button" data-start="${p}" data-i18n="patient.${p}"></button>`).join('');
  for (const btn of box.children) btn.onclick = () => startFor(btn.dataset.start);
}
function startFor(patient) {
  const fresh = !session.on && !restorable();
  if (!session.on && !fresh) continueSession();
  if (settings.patient !== patient) choosePatient(patient);
  if (fresh) startSession();
  else if (!timer.running) resumeSession();
  location.hash = '#cpr';
}

// ---------- quick check ----------

const triage = { at: FIRST, result: null };
const resetTriage = () => Object.assign(triage, { at: FIRST, result: null });
const answer = yes => () => {
  const step = next(triage.at, yes);
  if (step.result) triage.result = step.result; else triage.at = step.question;
  renderTriage();
};
$('triage-yes').onclick = answer(true);
$('triage-no').onclick = answer(false);
$('triage-restart').onclick = () => { resetTriage(); renderTriage(); };
$('triage-go').onclick = () => {
  location.hash = '#' + results[triage.result];
};

function renderTriage() {
  $('triage-text').innerHTML = triage.result ? t('triage.r.' + triage.result) : t('triage.q.' + triage.at);
  $('triage-answers').hidden = Boolean(triage.result);
  $('triage-go').hidden = !results[triage.result] || triage.result === 'cpr';
  $('triage-who').hidden = triage.result !== 'cpr';
  $('triage').classList.toggle('done', Boolean(triage.result));
}

// ---------- practice ----------

const practice = { taps: [], beat: null };
function tap(e) {
  e.preventDefault();
  practice.taps.push(performance.now());
  if (practice.taps.length > 400) practice.taps.splice(0, 200);
  buzz(15);
  renderPractice();
}
$('pad').addEventListener('pointerdown', tap);
$('pad').addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'Enter') tap(e); });
$('pad-reset').onclick = () => { practice.taps = []; renderPractice(); };
$('pad-beat').onchange = e => {
  stopPracticeBeat();
  if (!e.target.checked) return;
  ensureAudio();
  practice.beat = setInterval(() => beep(880), beatMs(DEFAULT_RATE));
};
function stopPracticeBeat() {
  clearInterval(practice.beat);
  practice.beat = null;
  $('pad-beat').checked = false;
}

function renderPractice() {
  const rate = tapRate(practice.taps), v = verdict(rate);
  $('pad-rate').textContent = rate ?? '--';
  $('pad-verdict').textContent = t('practice.' + v);
  $('pad').className = 'pad ' + v;
  const n = practice.taps.length;
  $('pad-score').textContent = n > 2 ? t('practice.score', { pct: Math.round(score(practice.taps) * 100), n }) : '';
}

// ---------- choices and settings ----------

// Each group starts from its recommended method (breaths matter more for children).
function choosePatient(patient) {
  settings.patient = patient;
  settings.ratio = pickRatio(patient);
  saveSettings();
  if (session.on) { rebase(); recordMode(); }
  render();
}
for (const btn of document.querySelectorAll('[data-patient]')) btn.onclick = () => choosePatient(btn.dataset.patient);

$('mode').onclick = () => { choosing = !choosing; render(); };

const recordMode = () => record('mode', { patient: settings.patient, ratio: settings.ratio });

function renderRatios() {
  $('ratios').innerHTML = ratiosFor(settings.patient).map(r =>
    `<button class="choice" type="button" data-ratio="${r}" aria-pressed="${r === settings.ratio}"><strong>${t('ratio.' + r)}</strong><span>${t(`ratio.${r}.hint`)}</span></button>`).join('');
  $('ratios').className = `choices ${ratiosFor(settings.patient).length === 2 ? 'two' : 'three'}`;
  for (const btn of $('ratios').querySelectorAll('button')) {
    btn.onclick = () => { settings.ratio = Number(btn.dataset.ratio); saveSettings(); if (session.on) { rebase(); recordMode(); } render(); };
  }
}

$('rate').oninput = e => {
  settings.rate = clampRate(e.target.value);
  saveSettings();
  if (session.on) rebase();
  render();
};
for (const name of ['sound', 'voice', 'vibrate']) {
  $('opt-' + name).onchange = e => {
    settings[name] = e.target.checked;
    saveSettings();
    if (name === 'sound') { cancelBeeps(); schedule(); }
  };
}
$('lang').onclick = () => {
  settings.lang = settings.lang === 'vi' ? 'en' : 'vi';
  t = translator(settings.lang);
  saveSettings();
  render();
};

// ---------- log ----------

const logText = () => summary(log.events, { t, activeMs: session.on ? timer.elapsed : activeMs, clock });
const previousText = () => previous.map(p => summary(p.events, { t, activeMs: p.activeMs, clock })).join('\n\n');
function renderLog() {
  $('log-text').textContent = logText();
  $('log-prev').hidden = !previous.length;
  $('log-prev-text').textContent = previousText();
}

function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.append(el);
  setTimeout(() => el.remove(), 1800);
}

$('log-share').onclick = async () => {
  const text = [logText(), previousText()].filter(Boolean).join('\n\n');
  try {
    if (navigator.share) await navigator.share({ title: t('log.title'), text });
    else { await navigator.clipboard.writeText(text); toast(t('log.copied')); }
  } catch { /* share sheet cancelled or clipboard blocked */ }
};
$('log-clear').onclick = () => {
  if (session.on || !log.events.length || !confirm(t('log.clearConfirm'))) return;
  log.clear();
  activeMs = 0;
  previous = [];
  store.set('cpr.previous', previous);
  store.set('cpr.log', []);
  store.set('cpr.activeMs', 0);
  renderLog();
};

// ---------- location ----------

let place = null;
$('locate').onclick = async () => {
  $('loc').hidden = false;
  $('loc-coords').textContent = t('sos.locating');
  $('loc-note').textContent = '';
  $('loc-actions').hidden = true;
  try {
    place = await locate();
    $('loc-coords').textContent = place.coords;
    $('loc-note').textContent = t('sos.accuracy', { m: place.accuracy });
    $('loc-map').href = place.url;
    $('loc-actions').hidden = false;
  } catch {
    place = null;
    $('loc-coords').textContent = '';
    $('loc-note').textContent = t('sos.error');
  }
};
$('loc-share').onclick = async () => {
  if (!place) return;
  const text = t('sos.message', place);
  try {
    if (navigator.share) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); toast(t('log.copied')); }
  } catch { /* share sheet cancelled or clipboard blocked */ }
};

// ---------- views ----------

const views = ['cpr', 'aed', 'choking', 'aid', 'recovery', 'more', 'check', 'practice'];
// Sub-views highlight the tab they belong to.
const tabOf = { check: 'cpr', practice: 'more', recovery: 'aid' };
const currentView = () => { const v = location.hash.slice(1); return views.includes(v) ? v : 'cpr'; };

function renderMini(p) {
  const show = session.on && currentView() !== 'cpr';
  $('mini').hidden = !show;
  if (!show) return;
  const status = session.analyzing ? t('aed.analyzing') : !timer.running ? t('cpr.paused')
    : p?.phase === 'breathe' ? t('cpr.breathe') : `${t('nav.cpr')} ${p?.count ?? ''}`;
  $('mini-btn').textContent = `${status} - ${timer.running ? clock(timer.elapsed) : `${session.pausedFor} s`}`;
}

// Built once with i18n slots, so re-rendering text keeps open sections open.
$('aid-topics').innerHTML = aidTopics.map(id =>
  `<details id="aid-${id}"><summary data-i18n="aid.${id}.title"></summary><ol data-i18n-list="aid.${id}.steps"></ol></details>`).join('');

function applyText() {
  document.documentElement.lang = settings.lang;
  for (const el of document.querySelectorAll('[data-i18n]')) el.innerHTML = t(el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-list]')) el.innerHTML = t(el.dataset.i18nList).map(s => `<li>${s}</li>`).join('');
  for (const el of document.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
  $('lang').textContent = languages.find(l => l !== settings.lang).toUpperCase();
  $('lang').setAttribute('aria-label', t('app.switchLang'));
  $('how-list').innerHTML = t('how.' + settings.patient).map(s => `<li>${s}</li>`).join('');
  $('hand-art').innerHTML = handArt(settings.patient, t('how.title'));
  $('pads-art').innerHTML = padsArt(t('aed.padsLabel'));
  $('recovery-art').innerHTML = recoveryArt(t('recovery.title'));
  $('rate-label').textContent = t('settings.rate', { rate: settings.rate });
}

function render() {
  applyText();
  const view = currentView();
  for (const el of document.querySelectorAll('[data-view]')) el.hidden = el.dataset.view !== view;
  for (const a of document.querySelectorAll('[data-tab]')) {
    if (a.dataset.tab === (tabOf[view] ?? view)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
  for (const btn of document.querySelectorAll('[data-patient]')) btn.setAttribute('aria-pressed', String(btn.dataset.patient === settings.patient));
  renderRatios();
  // During a rescue the choices fold into one line, so the count and Stop stay on top.
  $('mode').hidden = !session.on;
  $('mode').setAttribute('aria-expanded', String(choosing));
  $('mode-text').textContent = `${t('patient.' + settings.patient)} - ${t('ratio.' + settings.ratio)}`;
  $('choices').hidden = session.on && !choosing;

  $('rate').value = settings.rate;
  $('rate-now').textContent = String(settings.rate);
  for (const name of ['sound', 'voice', 'vibrate']) $('opt-' + name).checked = settings[name];
  $('shocks').textContent = String(log.count('shock'));

  const running = session.on && timer.running;
  $('start').textContent = !session.on ? t('cpr.start') : running ? t('cpr.stop') : t('cpr.resume');
  $('start').classList.toggle('secondary', running);
  $('end').hidden = !session.on;
  const ring = $('ring');
  ring.classList.toggle('on', running);
  ring.classList.toggle('analyze', session.analyzing);
  if (!running) ring.classList.remove('breathe');
  if (!session.on) { $('count').textContent = '0'; $('cue').textContent = t('cpr.ready'); }
  else if (!running) {
    $('count').textContent = String(session.pausedFor);
    $('cue').textContent = t(session.analyzing ? 'aed.analyzing' : 'cpr.stopped');
  }

  $('aed-hint').hidden = session.on;
  $('aed-analyzing').hidden = !session.analyzing;
  $('aed-actions').hidden = !session.on;
  for (const id of ['aed-arrived', 'aed-analyze']) $(id).disabled = session.analyzing;
  for (const id of ['aed-shock', 'aed-noshock']) $(id).disabled = !session.analyzing;
  $('log-clear').disabled = session.on;
  renderVoiceNote();
  $('triage-link').hidden = session.on;
  const pending = restorable();
  $('restore').hidden = !pending;
  $('start').hidden = pending;
  if (pending) $('restore-text').textContent = t('restore.text', { time: timeOfDay(log.events[0].at), active: clock(activeMs) });
  renderTriage();
  renderPractice();
  renderLog();
  renderMini();
}

window.addEventListener('hashchange', () => {
  if (currentView() === 'check') resetTriage();
  if (currentView() !== 'practice') stopPracticeBeat();
  render();
  window.scrollTo(0, 0);
});

// Space starts, pauses and resumes from the keyboard (and switch access).
document.addEventListener('keydown', e => {
  if (e.code === 'Space' && e.target === document.body && currentView() === 'cpr') { e.preventDefault(); $('start').click(); }
});

// ---------- install and offline ----------

$('share-app').onclick = async () => {
  const url = location.origin + location.pathname;
  try {
    if (navigator.share) await navigator.share({ title: 'CPR Coach', text: t('about.shareText'), url });
    else { await navigator.clipboard.writeText(`${t('about.shareText')} ${url}`); toast(t('log.copied')); }
  } catch { /* share sheet cancelled or clipboard blocked */ }
};

let installPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; $('install').hidden = false; });
$('install').onclick = async () => { await installPrompt?.prompt(); installPrompt = null; $('install').hidden = true; };
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline support is optional */ });
}

// An interrupted rescue takes priority over whatever tab was open.
if (restorable()) history.replaceState(null, '', '#cpr');
render();
document.documentElement.classList.add('ready');
