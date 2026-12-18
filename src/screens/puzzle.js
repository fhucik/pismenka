// Puzzle: the new letter is cut into 4 quadrants; the child drags them onto a faint outline with a finger.
import { LETTERS } from '../letters.js';
import { addStars } from '../progress.js';
import { PIECES, PIECE_HINT_MS, AUTO_PLACE_HINTS, shouldAutoPlace, slotOf, snaps, isComplete, clampPiece } from '../puzzle.js';
import { ICONS, candyLetterSVG, glyphBox } from '../art/ui.js';
import { el, sceneLayer, characterSVG, lifetime, jarElement, setJarCount, flyStar, reducedMotion, LOOK } from './common.js';

const TOP = 130; // room for the top bar; the 100x100 top-left corner stays empty
const GAP = 10;
const EDGE = 24;

// params: { letter: id, character, next: () => void }
export function render(root, ctx, params) {
  const letter = LETTERS.find((l) => l.id === params.letter);
  const glyph = letter.glyph;
  const ch = params.character;
  const color = LOOK[ch].color;
  const life = lifetime(ctx.audio);
  const gb = glyphBox(glyph);
  const ratio = gb.w / gb.h; // the cropped viewBox of candyLetterSVG: board and pieces share it

  const screen = el('div', 'screen puzzle');
  screen.appendChild(sceneLayer(ch));
  const jar = jarElement(ctx.state.stars);
  jar.classList.add('trace-jar');
  const board = el('div', 'puzzle-board');
  const outline = el('div', 'puzzle-letter puzzle-outline', candyLetterSVG(glyph, color, { crop: true }));
  board.appendChild(outline);
  board.appendChild(el('div', 'puzzle-grid'));
  const friend = el('div', 'game-friend', characterSVG(ctx.state, ch));
  [jar, board, friend].forEach((n) => screen.appendChild(n));

  const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5); // piece i goes to home spot order[i]
  const pieces = [];
  for (let i = 0; i < PIECES; i++) {
    const art = el('div', 'puzzle-letter', candyLetterSVG(glyph, color, { crop: true }));
    const box = el('div', 'puzzle-piece');
    box.appendChild(el('div', 'puzzle-tile'));
    box.appendChild(el('div', 'puzzle-clip')).appendChild(art);
    screen.appendChild(box);
    pieces.push({ i, box, art, x: 0, y: 0, rot: (Math.random() * 16 - 8), placed: false, jx: Math.random() - 0.5, jy: Math.random() - 0.5 });
  }
  root.appendChild(screen);

  let bl = 0, bt = 0, bw = 0, bh = 0, pw = 0, ph = 0;
  let sw = 0, sh = 0, friendTop = 0, fw = 0, jarLeft = 0;
  let m = 0, top0 = 0, wasPortrait = null;
  let idleHints = 0;
  const drags = new Map(); // pointerId -> { p, dx, dy }
  let hintTimer = null;
  let hinting = null;
  let locked = false;
  let leaving = false;

  function place(p, x, y) {
    p.x = x; p.y = y;
    p.box.style.left = x + 'px';
    p.box.style.top = y + 'px';
  }
  function setRot(p, deg) { p.box.style.transform = `rotate(${deg}deg)`; }

  // Geometry for a board of height bh: sizes, margins, home spots and whether everything fits on screen.
  // Each piece keeps a free margin m around it for its rotation (<= 8 deg), the jitter and a little air.
  function plan(bh, portrait) {
    const bw = bh * ratio, pw = bw / 2, ph = bh / 2;
    const m = 0.07 * Math.max(pw, ph) + 6;
    const bl = (sw - bw) / 2;
    const bt0 = bl + bw > jarLeft - GAP ? top0 : TOP; // a wide board must not touch the jar
    const out = { bw, bh, pw, ph, m, bl, bt: bt0, spots: [], ok: bw <= sw - 2 * EDGE && bh <= sh - EDGE - TOP };
    if (portrait) {
      // Board on top, two rows of two pieces below; the second row leaves room for the friend between its pieces.
      const y1 = bt0 + bh + GAP + m, y2 = y1 + ph + 2 * m;
      const lx = (EDGE + (sw - fw) / 2 - GAP) / 2 - pw / 2, rx = sw - lx - pw;
      out.spots = [{ x: lx, y: y1 }, { x: lx, y: y2 }, { x: rx, y: y1 }, { x: rx, y: y2 }];
      out.ok = out.ok && bt0 + bh <= sh - EDGE && lx >= EDGE + m - 2 && y2 + ph + m <= sh - 12;
    } else {
      out.bt = Math.max(TOP, TOP + (sh - EDGE - TOP - bh) / 2);
      const lx = (EDGE + bl) / 2 - pw / 2, rx = (bl + bw + sw - EDGE) / 2 - pw / 2;
      const yl = TOP + m, yr = top0 + m; // the jar sits top right, so the right column starts lower
      out.spots = [{ x: lx, y: yl }, { x: lx, y: yl + ph + 2 * m }, { x: rx, y: yr }, { x: rx, y: yr + ph + 2 * m }];
      out.ok = out.ok && lx >= EDGE + m - 2 && yl + 2 * ph + 3 * m <= friendTop - GAP && yr + 2 * ph + 3 * m <= sh - EDGE;
    }
    return out;
  }

  function layout() {
    sw = screen.clientWidth; sh = screen.clientHeight;
    const sr = screen.getBoundingClientRect(), fr = friend.getBoundingClientRect(), jr = jar.getBoundingClientRect();
    friendTop = fr.top - sr.top;
    fw = fr.width;
    jarLeft = jr.left - sr.left;
    const portrait = sh > sw;
    top0 = Math.max(TOP, jr.bottom - sr.top + GAP);
    let lo = 80, hi = Math.max(80, Math.min(sh - EDGE - TOP, (sw - 2 * EDGE) / ratio));
    if (plan(hi, portrait).ok) lo = hi;
    else for (let n = 0; n < 24; n++) { const mid = (lo + hi) / 2; if (plan(mid, portrait).ok) lo = mid; else hi = mid; }
    const g = plan(lo, portrait);
    ({ bw, bh, pw, ph, m, bl, bt } = g);
    board.style.cssText = `left:${bl}px;top:${bt}px;width:${bw}px;height:${bh}px`;
    const spots = g.spots;
    const flipped = wasPortrait !== null && wasPortrait !== portrait;
    wasPortrait = portrait;
    for (const p of pieces) {
      const { col, row } = slotOf(p.i);
      p.box.style.width = pw + 'px';
      p.box.style.height = ph + 'px';
      p.art.style.cssText = `width:${bw}px;height:${bh}px;left:${-col * pw}px;top:${-row * ph}px`;
      if (p.placed) { place(p, bl + col * pw, bt + row * ph); continue; }
      if ([...drags.values()].some((d) => d.p === p)) continue;
      if (p.moved && !flipped) { const c = clampPiece(p.x, p.y, pw, ph, sw, sh); place(p, c.x, c.y); continue; }
      const sp = spots[order[p.i]];
      const c = clampPiece(sp.x + p.jx * 6, sp.y + p.jy * 6, pw, ph, sw, sh);
      place(p, c.x, c.y);
      if (flipped) { p.moved = false; }
    }
  }

  function clearHint() {
    if (hinting) { hinting.anim?.cancel(); hinting.box.classList.remove('hint'); hinting = null; }
    clearTimeout(hintTimer);
    hintTimer = null;
  }
  function armHint() {
    clearTimeout(hintTimer);
    if (locked || leaving) return;
    hintTimer = setTimeout(() => {
      if (!life.alive || locked) return;
      const free = pieces.filter((p) => !p.placed && ![...drags.values()].some((d) => d.p === p));
      if (!free.length) return;
      const p = free[Math.floor(Math.random() * free.length)];
      idleHints += 1;
      if (shouldAutoPlace(idleHints)) { autoPlace(p); return; }
      hinting = { box: p.box, anim: null };
      if (reducedMotion()) p.box.classList.add('hint');
      else hinting.anim = p.box.animate(
        [{ transform: `rotate(${p.rot}deg)` }, { transform: `rotate(${p.rot - 9}deg) scale(1.08)` }, { transform: `rotate(${p.rot + 9}deg) scale(1.08)` }, { transform: `rotate(${p.rot}deg)` }],
        { duration: 700, iterations: 4 });
      armHint();
    }, PIECE_HINT_MS);
  }

  // Marks p as placed in its slot; returns true when that completed the puzzle.
  function settle(p) {
    const { col, row } = slotOf(p.i);
    place(p, bl + col * pw, bt + row * ph);
    p.placed = true;
    p.box.classList.add('placed');
    ctx.audio.sfx('pop');
    idleHints = 0;
    if (isComplete(pieces.map((q) => q.placed))) { finish(); return true; }
    return false;
  }

  // Time fallback: nobody snapped a piece after the hints, so the piece slides home by itself.
  function autoPlace(p) {
    clearHint();
    p.rot = 0;
    p.moved = true;
    if (!reducedMotion()) {
      p.box.style.transition = 'left .7s ease-in-out, top .7s ease-in-out, transform .7s ease-in-out';
      life.wait(800).then(() => { p.box.style.transition = ''; });
    }
    setRot(p, 0);
    const done = settle(p);
    idleHints = AUTO_PLACE_HINTS - 1; // the next piece follows after one more hint
    if (!done) armHint();
  }

  async function finish() {
    locked = true;
    clearHint();
    board.classList.add('done');
    ctx.audio.sfx('sparkle');
    ctx.setState((s) => addStars(s, 1));
    const star = flyStar(ICONS.star, board, jar).then(() => { if (life.alive) setJarCount(jar, ctx.state.stars); });
    await Promise.all([life.say('word-' + letter.id), star, life.wait(500)]);
    if (!life.alive || leaving) return;
    leaving = true;
    params.next();
  }

  function onDown(e, p) {
    if (locked || p.placed || [...drags.values()].some((d) => d.p === p)) return;
    e.preventDefault();
    try { p.box.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    clearHint();
    const sr = screen.getBoundingClientRect();
    drags.set(e.pointerId, { p, dx: e.clientX - sr.left - p.x, dy: e.clientY - sr.top - p.y });
    p.rot = 0;
    p.moved = true;
    setRot(p, 0);
    p.box.classList.add('drag');
  }
  function onMove(e) {
    const d = drags.get(e.pointerId);
    if (!d) return;
    e.preventDefault();
    const sr = screen.getBoundingClientRect();
    place(d.p, e.clientX - sr.left - d.dx, e.clientY - sr.top - d.dy);
  }
  function onUp(e) {
    const d = drags.get(e.pointerId);
    if (!d) return;
    drags.delete(e.pointerId);
    const p = d.p;
    p.box.classList.remove('drag');
    const c = clampPiece(p.x, p.y, pw, ph, sw, sh);
    place(p, c.x, c.y);
    if (snaps(p.i, c.x - bl, c.y - bt, bw, bh)) {
      if (settle(p)) return;
    }
    armHint();
  }
  for (const p of pieces) {
    p.box.addEventListener('pointerdown', (e) => onDown(e, p));
    p.box.addEventListener('pointermove', onMove);
    p.box.addEventListener('pointerup', onUp);
    p.box.addEventListener('pointercancel', onUp);
  }

  const onResize = () => { if (life.alive) layout(); };
  window.addEventListener('resize', onResize);

  layout();
  for (const p of pieces) setRot(p, p.rot);
  life.say('puzzle');
  armHint();
  return () => {
    life.end();
    clearHint();
    window.removeEventListener('resize', onResize);
  };
}
