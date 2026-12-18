// Tracing decisions: how much of the letter was followed, and when to hint or accept. Pure, no DOM.

export const TRACE_PASS = 0.6;
export const TRACE_HINT_MS = 25000;
export const TRACE_GIVE_MS = 45000;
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

// 'done' when the trace is good enough or the child has waited long enough, 'hint' after the first wait, else 'wait'.
export function traceDecision(cov, elapsedMs) {
  if (cov >= TRACE_PASS || elapsedMs >= TRACE_GIVE_MS) return 'done';
  if (elapsedMs >= TRACE_HINT_MS) return 'hint';
  return 'wait';
}
