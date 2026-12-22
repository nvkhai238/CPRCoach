// Practice mode: the learner taps along as if compressing; we report their rate.
import { MIN_RATE, MAX_RATE } from './cpr.js';

const WINDOW = 8;      // taps used for the live rate
const MAX_GAP = 2000;  // a gap longer than this starts a new burst

/** Rate per minute from tap times (ms), using the median of recent intervals. */
export function tapRate(times) {
  const gaps = [];
  for (let i = Math.max(1, times.length - WINDOW); i < times.length; i++) gaps.push(times[i] - times[i - 1]);
  const recent = gaps.slice(gaps.findLastIndex(g => g > MAX_GAP) + 1);
  if (recent.length < 2) return null;
  recent.sort((a, b) => a - b);
  const mid = recent.length >> 1;
  const median = recent.length % 2 ? recent[mid] : (recent[mid - 1] + recent[mid]) / 2;
  return Math.round(60000 / median);
}

export const verdict = rate => rate === null ? 'none' : rate < MIN_RATE ? 'slow' : rate > MAX_RATE ? 'fast' : 'good';

/** Share (0..1) of all intervals that were within 100-120 per minute, ignoring long pauses. */
export function score(times) {
  let good = 0, total = 0;
  for (let i = 1; i < times.length; i++) {
    const gap = times[i] - times[i - 1];
    if (gap > MAX_GAP) continue;
    total++;
    const rate = 60000 / gap;
    if (rate >= MIN_RATE && rate <= MAX_RATE) good++;
  }
  return total ? good / total : 0;
}
