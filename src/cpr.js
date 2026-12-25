// Pure CPR timing logic (no DOM), tested with node --test.
// Guidance: AHA and ERC, 2025 editions (docs/MEDICAL.md). 100-120 compressions per minute; 30:2 (or 15:2 for two
// rescuers on a child or infant); continuous hands-only compressions for untrained rescuers;
// swap the compressor about every 2 minutes; pauses under 10 seconds.

export const DEFAULT_RATE = 110;
export const MIN_RATE = 100;
export const MAX_RATE = 120;
export const BREATH_MS = 5000;   // two rescue breaths of about 1 s each, pause under 10 s
export const SWAP_MS = 120000;   // change compressor every 2 minutes

export const clampRate = rate => Math.min(MAX_RATE, Math.max(MIN_RATE, Math.round(Number(rate) || DEFAULT_RATE)));
export const beatMs = rate => 60000 / clampRate(rate);

/**
 * Where the rescuer is after `ms` milliseconds of active CPR (pauses excluded).
 * ratio: 0 = hands-only (continuous), 30 = 30:2, 15 = 15:2.
 * Returns { phase: 'compress'|'breathe', count, beat, cycle, swaps, breathLeft }.
 * `beat` is a running index that changes exactly once per compression (for the beep);
 * during breaths it is negative and unique per pause.
 */
export function phaseAt(ms, { ratio = 0, rate = DEFAULT_RATE } = {}) {
  const t = Math.max(0, ms);
  const beat = beatMs(rate);
  const swaps = Math.floor(t / SWAP_MS);
  if (!ratio) {
    const n = Math.floor(t / beat);
    return { phase: 'compress', count: (n % 30) + 1, beat: n, cycle: Math.floor(n / 30) + 1, swaps, breathLeft: 0 };
  }
  const block = ratio * beat, cycleMs = block + BREATH_MS;
  const cycle = Math.floor(t / cycleMs);
  const inCycle = t - cycle * cycleMs;
  if (inCycle < block) {
    const n = Math.floor(inCycle / beat);
    return { phase: 'compress', count: n + 1, beat: cycle * ratio + n, cycle: cycle + 1, swaps, breathLeft: 0 };
  }
  return { phase: 'breathe', count: ratio, beat: -1 - cycle, cycle: cycle + 1, swaps,
    breathLeft: Math.ceil((cycleMs - inCycle) / 1000) };
}

/**
 * How many times a pause of `s` seconds should have been called out: every 10 s, the guideline
 * limit for a pause, or every 20 s while an AED analyses, which takes longer. Three at most.
 */
export const pauseReminders = (s, analyzing) => Math.min(3, Math.floor(s / (analyzing ? 20 : 10)));

/** mm:ss (or h:mm:ss past an hour). */
export function clock(ms) {
  const s = Math.floor(Math.max(0, ms) / 1000);
  const mm = String(Math.floor(s / 60) % 60).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
  return s >= 3600 ? `${Math.floor(s / 3600)}:${mm}:${ss}` : `${mm}:${ss}`;
}

/**
 * A stopwatch that only counts while running, so AED analysis pauses do not advance the
 * compression rhythm. `now` is injected for tests.
 */
export function createTimer(now = () => Date.now()) {
  let total = 0, since = null;
  return {
    start() { if (since === null) since = now(); },
    pause() { if (since !== null) { total += now() - since; since = null; } },
    reset(fromMs = 0) { total = fromMs; since = null; },
    get running() { return since !== null; },
    get elapsed() { return total + (since === null ? 0 : now() - since); }
  };
}

/**
 * Sound cues that start in [fromMs, toMs) of active CPR, for scheduling beeps ahead on the
 * audio clock: { at, kind } with kind 'beat', 'accent' (first compression of a set) or
 * 'breathe' (start of the breath pause). Matches phaseAt exactly.
 */
export function cues(fromMs, toMs, { ratio = 0, rate = DEFAULT_RATE } = {}) {
  const beat = beatMs(rate), out = [];
  const from = Math.max(0, fromMs);
  if (!ratio) {
    for (let n = Math.ceil(from / beat); n * beat < toMs; n++) out.push({ at: n * beat, kind: 'beat' });
    return out;
  }
  const block = ratio * beat, cycleMs = block + BREATH_MS;
  for (let c = Math.floor(from / cycleMs); c * cycleMs < toMs; c++) {
    const start = c * cycleMs;
    for (let i = 0; i < ratio; i++) out.push({ at: start + i * beat, kind: i ? 'beat' : 'accent' });
    out.push({ at: start + block, kind: 'breathe' });
  }
  return out.filter(e => e.at >= from && e.at < toMs);
}
