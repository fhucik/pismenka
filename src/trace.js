// Tracing decisions: how much of the letter was followed, and when to hint or accept. Pure, no DOM.

export const TRACE_PASS = 0.75;
export const TRACE_HINT_MS = 40000;
export const TRACE_GIVE_MS = 90000;
// Quiet time after the finger lifts before a trace is judged, so a letter drawn in several strokes is not cut short.
export const TRACE_SETTLE_MS = 1500;
export const TRACE_ATTEMPTS = 3;
export const GRID = 64;

// Share (0-1) of the template's non-zero cells that are also non-zero in the drawn grid.
export function coverage(template, drawn) {
  let total = 0;
  let hit = 0;
  for (let i = 0; i < template.length; i++) {
    if (!template[i]) continue;
    total++;
    if (drawn[i]) hit++;
  }
  return total === 0 ? 0 : hit / total;
}

// 'done' when the trace is good enough (or the child has tried long enough) and the finger has rested
// TRACE_SETTLE_MS; 'hint' after the first wait; else 'wait'. Never 'done' while drawing.
export function traceDecision(cov, elapsedMs, idleMs, drawing) {
  const settled = !drawing && idleMs >= TRACE_SETTLE_MS;
  if (settled && (cov >= TRACE_PASS || elapsedMs >= TRACE_GIVE_MS)) return 'done';
  if (elapsedMs >= TRACE_HINT_MS) return 'hint';
  return 'wait';
}
