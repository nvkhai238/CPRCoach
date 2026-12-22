// Pure CPR timing logic (no DOM), so it can be tested with node --test.
// Adult guidance (AHA / ERC): 100-120 compressions per minute, 30:2 for trained rescuers,
// continuous hands-only compressions otherwise, swap the compressor about every 2 minutes.

export const RATE = 110;                 // compressions per minute, middle of 100-120
export const BEAT_MS = 60000 / RATE;
export const COMPRESSIONS = 30;          // per cycle in 30:2 mode
export const BREATH_MS = 5000;           // two rescue breaths; keep the pause under 10 s
export const SWAP_MS = 120000;           // change compressor every 2 minutes

const BLOCK_MS = COMPRESSIONS * BEAT_MS;
const CYCLE_MS = BLOCK_MS + BREATH_MS;

/**
 * Where the rescuer is at `ms` milliseconds after starting.
 * mode: 'hands' (continuous compressions) or '30:2'.
 * Returns { phase: 'compress'|'breathe', count, beat, cycle, swaps, breathLeft }.
 * `beat` is a running index that changes exactly once per compression (for the beep).
 */
export function phaseAt(ms, mode) {
  const t = Math.max(0, ms);
  const swaps = Math.floor(t / SWAP_MS);
  if (mode === 'hands') {
    const beat = Math.floor(t / BEAT_MS);
    return { phase: 'compress', count: (beat % COMPRESSIONS) + 1, beat, cycle: Math.floor(beat / COMPRESSIONS) + 1, swaps, breathLeft: 0 };
  }
  const cycle = Math.floor(t / CYCLE_MS);
  const inCycle = t - cycle * CYCLE_MS;
  if (inCycle < BLOCK_MS) {
    const n = Math.floor(inCycle / BEAT_MS);
    return { phase: 'compress', count: n + 1, beat: cycle * COMPRESSIONS + n, cycle: cycle + 1, swaps, breathLeft: 0 };
  }
  return { phase: 'breathe', count: COMPRESSIONS, beat: -1 - cycle, cycle: cycle + 1, swaps,
    breathLeft: Math.ceil((CYCLE_MS - inCycle) / 1000) };
}

/** mm:ss for the elapsed timer. */
export function clock(ms) {
  const s = Math.floor(Math.max(0, ms) / 1000);
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
