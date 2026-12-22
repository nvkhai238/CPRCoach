import { phaseAt, clock, BEAT_MS } from './cpr.js';

const $ = id => document.getElementById(id);
const ring = $('ring'), count = $('count'), cue = $('cue'), startBtn = $('start');
const state = { mode: 'hands', running: false, start: 0, lastBeat: null, lastPhase: null, swaps: 0, wake: null };
let audio = null;

function setMode(mode) {
  state.mode = mode;
  $('mode-hands').setAttribute('aria-pressed', String(mode === 'hands'));
  $('mode-302').setAttribute('aria-pressed', String(mode === '30:2'));
  if (state.running) restart();
}
$('mode-hands').onclick = () => setMode('hands');
$('mode-302').onclick = () => setMode('30:2');

function beep(freq = 880, length = 0.06) {
  if (!audio) return;
  const t = audio.currentTime, osc = audio.createOscillator(), gain = audio.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.35, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length);
}

// Spoken cues in Vietnamese when the device has a voice for it; beeps work regardless.
function say(text) {
  $('live').textContent = text;
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'vi-VN';
  u.rate = 1.1;
  synth.speak(u);
}

async function keepAwake() {
  try { state.wake = await navigator.wakeLock?.request('screen'); } catch { state.wake = null; }
}
document.addEventListener('visibilitychange', () => {
  if (state.running && document.visibilityState === 'visible') keepAwake();
});

function restart() {
  Object.assign(state, { start: performance.now(), lastBeat: null, lastPhase: null, swaps: 0 });
}

function toggle() {
  if (!state.running) {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    state.running = true;
    restart();
    keepAwake();
    startBtn.textContent = 'Dừng';
    startBtn.classList.add('stop');
    ring.classList.add('on');
    say('Ép mạnh, ép nhanh, theo tiếng bíp');
    requestAnimationFrame(tick);
  } else {
    state.running = false;
    state.wake?.release?.();
    startBtn.textContent = 'Bắt đầu ép tim';
    startBtn.classList.remove('stop');
    ring.classList.remove('on', 'breathe');
    cue.textContent = 'Đã dừng. Bấm để tiếp tục.';
    window.speechSynthesis?.cancel();
  }
}
startBtn.onclick = toggle;

function tick(now) {
  if (!state.running) return;
  const elapsed = now - state.start;
  const p = phaseAt(elapsed, state.mode);
  $('time').textContent = clock(elapsed);
  $('cycles').textContent = String(p.cycle);
  if (p.phase === 'compress') {
    if (p.beat !== state.lastBeat) {
      state.lastBeat = p.beat;
      // Accent the first compression of each set of 30 so rescuers can keep count.
      beep(p.count === 1 ? 1175 : 880);
      ring.classList.remove('pulse');
      void ring.offsetWidth;
      ring.classList.add('pulse');
    }
    count.textContent = String(p.count);
    cue.textContent = state.mode === '30:2' ? 'Ép tim: sâu 5-6 cm' : 'Ép mạnh, ép nhanh';
    ring.classList.remove('breathe');
  } else {
    if (state.lastPhase !== 'breathe') { say('Thổi 2 hơi'); beep(523, 0.25); }
    count.textContent = String(p.breathLeft);
    cue.textContent = 'Thổi 2 hơi, rồi ép tiếp';
    ring.classList.add('breathe');
  }
  if (p.swaps > state.swaps) {
    state.swaps = p.swaps;
    $('swap').classList.add('show');
    say('Đã hai phút. Đổi người ép tim nếu có thể');
    setTimeout(() => $('swap').classList.remove('show'), 15000);
  }
  state.lastPhase = p.phase;
  requestAnimationFrame(tick);
}

// Space or Enter starts and stops, for keyboards and switch access.
document.addEventListener('keydown', e => {
  if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); toggle(); }
});
// Expose the beat length for quick checks in the console.
window.cprBeatMs = BEAT_MS;
