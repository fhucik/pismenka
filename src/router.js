// Minimal screen router: one screen at a time, each render(root, ctx, params) returns cleanup().
const screens = {};
let root = null;
let ctx = null;
let cleanup = null;
let nav = 0;

export function init(rootEl, context, table) {
  root = rootEl;
  ctx = context;
  Object.assign(screens, table);
}

export function go(name, params = {}) {
  const screen = screens[name];
  if (!screen) throw new Error('router: unknown screen ' + name);
  const my = ++nav;
  if (cleanup) {
    const c = cleanup;
    cleanup = null;
    try { c(); } catch (e) { console.warn('router: cleanup failed', e); }
  }
  root.replaceChildren();
  const result = screen.render(root, ctx, params);
  // A screen may redirect with go() while rendering: then its own cleanup must run at once.
  if (my === nav) cleanup = typeof result === 'function' ? result : null;
  else if (typeof result === 'function') result();
}
