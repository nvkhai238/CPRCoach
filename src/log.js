// Event log of a rescue, so the rescuer can hand a summary to paramedics.
// Events: { type, at (epoch ms), ...details }. Types: start, pause, resume, stop, swap,
// aed, analyze, shock, noshock, mode (patient or method changed mid-rescue).

export function createLog(now = () => Date.now()) {
  const events = [];
  return {
    events,
    add(type, details = {}) {
      const e = { type, at: now(), ...details };
      events.push(e);
      return e;
    },
    count(type) { return events.filter(e => e.type === type).length; },
    clear() { events.length = 0; }
  };
}

/** Time without compressions (ms): from each pause or AED analysis until compressions restart. */
export function handsOff(events) {
  let total = 0, since = null;
  for (const e of events) {
    if (e.type === 'pause' || e.type === 'analyze') since ??= e.at;
    else if (since !== null && ['resume', 'shock', 'noshock'].includes(e.type)) { total += e.at - since; since = null; }
  }
  return total;
}

const pad = n => String(n).padStart(2, '0');
export const timeOfDay = at => { const d = new Date(at); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

/**
 * Plain-text handover summary. `t` translates keys (see i18n.js); `activeMs` is total
 * compression time.
 */
export function summary(events, { t, activeMs, clock }) {
  if (!events.length) return t('log.empty');
  const start = events.find(e => e.type === 'start');
  const shocks = events.filter(e => e.type === 'shock');
  const aed = events.find(e => e.type === 'aed');
  const lines = [t('log.title')];
  if (start) lines.push(t('log.started', { time: timeOfDay(start.at), patient: t('patient.' + start.patient), mode: t('ratio.' + start.ratio) }));
  lines.push(t('log.active', { time: clock(activeMs) }));
  const gaps = handsOff(events);
  if (gaps) lines.push(t('log.gaps', { time: clock(gaps) }));
  for (const m of events.filter(e => e.type === 'mode'))
    lines.push(t('log.mode', { time: timeOfDay(m.at), patient: t('patient.' + m.patient), mode: t('ratio.' + m.ratio) }));
  if (aed) lines.push(t('log.aed', { time: timeOfDay(aed.at) }));
  lines.push(t('log.shocks', { n: shocks.length, times: shocks.map(s => timeOfDay(s.at)).join(', ') || '-' }));
  const swaps = events.filter(e => e.type === 'swap').length;
  if (swaps) lines.push(t('log.swaps', { n: swaps }));
  const stop = [...events].reverse().find(e => e.type === 'stop');
  if (stop) lines.push(t('log.stopped', { time: timeOfDay(stop.at) }));
  lines.push(t('log.generated'));
  return lines.join('\n');
}

const KEEP_MS = 12 * 3600000;

/**
 * Earlier rescues ({ events, activeMs }) to keep when a new one starts, since the person may
 * arrest again or Start may be pressed by mistake. Anything older than 12 hours is dropped.
 */
export const earlier = (logs, current, now = Date.now()) =>
  [...logs, current].filter(l => l.events.length && now - l.events[0].at < KEEP_MS);

/** A rescue that was started but never ended (the page was closed or reloaded mid-CPR). */
export const unfinished = events => events[0]?.type === 'start' && !events.some(e => e.type === 'stop');
