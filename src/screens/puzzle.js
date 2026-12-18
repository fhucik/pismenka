// Puzzle: the new letter is cut into 4 quadrants; the child drags them onto a faint outline with a finger.
import { LETTERS } from '../letters.js';
import { addStars } from '../progress.js';
import { PIECES, PIECE_HINT_MS, slotOf, snaps, isComplete, clampPiece } from '../puzzle.js';
import { ICONS, candyLetterSVG } from '../art/ui.js';
import { el, sceneLayer, characterSVG, lifetime, jarElement, setJarCount, flyStar, reducedMotion, LOOK } from './common.js';

const TOP = 130; // room for the top bar; the 100x100 top-left corner stays empty
const GAP = 12;
const EDGE = 24;

// params: { letter: id, character, next: () => void }
export function render(root, ctx, params) {
  const letter = LETTERS.find((l) => l.id === params.letter);
  const glyph = letter.glyph;
  const ch = params.character;
  const color = LOOK[ch].color;
  const life = lifetime(ctx.audio);
  const ratio = (glyph.length > 1 ? 340 : 230) / 262; // candyLetterSVG's viewBox: board and pieces share it

  const screen = el('div', 'screen puzzle');
  screen.appendChild(sceneLayer(ch));
  const jar = jarElement(ctx.state.stars);
  jar.classList.add('trace-jar');
  const board = el('div', 'puzzle-board');
  const outline = el('div', 'puzzle-letter puzzle-outline', candyLetterSVG(glyph, color));
  board.appendChild(outline);
  board.appendChild(el('div', 'puzzle-grid'));
  const friend = el('div', 'game-friend', characterSVG(ctx.state, ch));
  [jar, board, friend].forEach((n) => screen.appendChild(n));

  const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5); // piece i goes to home spot order[i]
  const pieces = [];
  for (let i = 0; i < PIECES; i++) {
    const art = el('div', 'puzzle-letter', candyLetterSVG(glyph, color));
    const box = el('div', 'puzzle-piece');
    box.appendChild(el('div', 'puzzle-clip')).appendChild(art);
    screen.appendChild(box);
    pieces.push({ i, box, art, x: 0, y: 0, rot: (Math.random() * 24 - 12), placed: false, jx: Math.random() - 0.5, jy: Math.random() - 0.5 });
  }
  root.appendChild(screen);

  let bl = 0, bt = 0, bw = 0, bh = 0, pw = 0, ph = 0;
  let sw = 0, sh = 0, friendTop = 0;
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

  // Free margin around a piece for its rotation (<= 12 deg), the jitter and a little air.
  const margin = (h) => 0.065 * Math.max(ratio, 1) * h + 8;
  let m = 0, top0 = 0, wasPortrait = null;

  function homes(portrait) {
    const out = [];
    if (portrait) {
      const x0 = (sw - (4 * pw + 6 * m)) / 2;
      const y = bt + bh + GAP + m + Math.max(0, (friendTop - GAP - (bt + bh + GAP) - ph - 2 * m) / 2); // centred in the free band
      for (let k = 0; k < 4; k++) out.push({ x: x0 + k * (pw + 2 * m), y });
    } else {
      const lx = (EDGE + bl) / 2 - pw / 2, rx = (bl + bw + sw - EDGE) / 2 - pw / 2;
      const y0 = top0 + m, y1 = y0 + ph + 2 * m;
      out.push({ x: lx, y: y0 }, { x: lx, y: y1 }, { x: rx, y: y0 }, { x: rx, y: y1 });
    }
    return out;
  }

  function layout() {
    sw = screen.clientWidth; sh = screen.clientHeight;
    const sr = screen.getBoundingClientRect(), fr = friend.getBoundingClientRect(), jr = jar.getBoundingClientRect();
    friendTop = fr.top - sr.top;
    const portrait = sh > sw;
    const k = Math.max(ratio, 1);
    top0 = Math.max(TOP, jr.bottom - sr.top + GAP);
    let boardH;
    if (portrait) {
      const byW = (sw - 2 * EDGE - 48) / (2 * ratio + 0.39 * k); // 4 pieces in a row below the board
      const byH = (friendTop - TOP - 2 * GAP - 16) / (1.5 + 0.13 * k);
      boardH = Math.min(byW, byH);
    } else {
      const byW = (sw - 2 * EDGE - 32) / (2 * ratio + 0.26 * k);
      const byH = (Math.min(sh - EDGE, friendTop - GAP) - top0 - 32) / (1 + 0.26 * k); // left column sits above the friend
      boardH = Math.min(byW, byH);
    }
    bh = Math.max(80, boardH); bw = bh * ratio; pw = bw / 2; ph = bh / 2;
    m = margin(bh);
    bl = (sw - bw) / 2;
    bt = portrait ? TOP : Math.max(TOP, TOP + (sh - EDGE - TOP - bh) / 2);
    board.style.cssText = `left:${bl}px;top:${bt}px;width:${bw}px;height:${bh}px`;
    const spots = homes(portrait);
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
      const c = clampPiece(sp.x + p.jx * 8, sp.y + p.jy * 8, pw, ph, sw, sh);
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
      hinting = { box: p.box, anim: null };
      if (reducedMotion()) p.box.classList.add('hint');
      else hinting.anim = p.box.animate(
        [{ transform: `rotate(${p.rot}deg)` }, { transform: `rotate(${p.rot - 9}deg) scale(1.08)` }, { transform: `rotate(${p.rot + 9}deg) scale(1.08)` }, { transform: `rotate(${p.rot}deg)` }],
        { duration: 700, iterations: 4 });
      armHint();
    }, PIECE_HINT_MS);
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
      const { col, row } = slotOf(p.i);
      place(p, bl + col * pw, bt + row * ph);
      p.placed = true;
      p.box.classList.add('placed');
      ctx.audio.sfx('pop');
      if (isComplete(pieces.map((q) => q.placed))) { finish(); return; }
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
