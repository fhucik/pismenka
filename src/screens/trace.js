// Trace a new letter with a finger over a faint template, three times in a row. Free drawing, no stroke order.
import { LETTERS } from '../letters.js';
import { PRAISES } from '../phrases.js';
import { addStars } from '../progress.js';
import { coverage, traceDecision, TRACE_ATTEMPTS, GRID } from '../trace.js';
import { ICONS, INK } from '../art/ui.js';
import { el, iconButton, sceneLayer, characterSVG, lifetime, jarElement, setJarCount, flyStar, reducedMotion, LOOK } from './common.js';

const FONT = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
// Board box in glyph units: snug around a 172px capital (room above for accents), wide for CH.
const BOX_H = 200, BASE = 168;
const RATIO = (glyph) => (glyph.length > 1 ? 330 : 200) / BOX_H;

let lastPraise = null;

// Draws the glyph scaled into w×h (same font and weight as candyLetterSVG, framed snugly).
// mask: solid fill only, used for the hidden grid; otherwise a soft fill plus dashed outline.
export function drawTemplate(c, glyph, w, h, color, mask = false) {
  const k = h / BOX_H;
  c.save();
  c.font = `900 ${172 * k}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.lineJoin = 'round';
  if (mask) {
    c.fillStyle = '#000';
    c.fillText(glyph, w / 2, BASE * k);
  } else {
    c.globalAlpha = 0.25;
    c.fillStyle = color;
    c.fillText(glyph, w / 2, BASE * k);
    c.globalAlpha = 0.4;
    c.strokeStyle = INK;
    c.lineWidth = Math.max(2, 4 * k);
    c.setLineDash([14 * k, 10 * k]);
    c.strokeText(glyph, w / 2, BASE * k);
  }
  c.restore();
}

function alphaCells(c, gw, gh) {
  const data = c.getImageData(0, 0, gw, gh).data;
  const cells = new Uint8Array(gw * gh);
  for (let i = 0; i < cells.length; i++) cells[i] = data[i * 4 + 3] > 0 ? 1 : 0;
  return cells;
}

// params: { letter: id, character, next: () => void }
export function render(root, ctx, params) {
  const letter = LETTERS.find((l) => l.id === params.letter);
  const glyph = letter.glyph;
  const ch = params.character;
  const color = LOOK[ch].color;
  const life = lifetime(ctx.audio);

  const screen = el('div', 'screen trace');
  screen.appendChild(sceneLayer(ch));
  const erase = iconButton(ICONS.erase, 'Smazat', 'trace-erase');
  const slots = el('div', 'trace-stars');
  const slotEls = [];
  for (let i = 0; i < TRACE_ATTEMPTS; i++) {
    const s = el('div', 'trace-slot', ICONS.star);
    slotEls.push(s);
    slots.appendChild(s);
  }
  const jar = jarElement(ctx.state.stars);
  jar.classList.add('trace-jar');
  const board = el('div', 'trace-board');
  const tplCanvas = el('canvas', 'trace-canvas');
  const drawCanvas = el('canvas', 'trace-canvas trace-draw');
  board.appendChild(tplCanvas);
  board.appendChild(drawCanvas);
  const friend = el('div', 'game-friend', characterSVG(ctx.state, ch));
  [erase, slots, jar, board, friend].forEach((n) => screen.appendChild(n));
  root.appendChild(screen);

  let bw = 0, bh = 0, gw = 0, gh = 0, scale = 1;
  let template = new Uint8Array(0);
  let drawn = new Uint8Array(0);
  let gridCtx = null;
  let dctx = null;
  const last = new Map(); // pointerId -> last point, so two fingers never join up
  let firstTouch = null;
  let lastLift = 0; // when the last finger lifted
  let hinted = false;
  let locked = false;
  let passes = 0;
  let leaving = false;
  let lastPrompt = Date.now();
  let prompts = 0;

  function layout() {
    const W = screen.clientWidth, H = screen.clientHeight;
    const fr = friend.getBoundingClientRect(), sr = screen.getBoundingClientRect();
    const portrait = H > W;
    const top = 150;
    let left = 24, right = 24, bottom = 24;
    if (portrait) bottom = Math.max(24, sr.bottom - fr.top + 8);
    else left = Math.max(24, fr.right - sr.left + 8);
    const availW = Math.max(100, W - left - right), availH = Math.max(100, H - top - bottom);
    const ratio = RATIO(glyph);
    bh = Math.min(availH, availW / ratio);
    bw = bh * ratio;
    board.style.width = bw + 'px';
    board.style.height = bh + 'px';
    board.style.left = left + (availW - bw) / 2 + 'px';
    board.style.top = top + (availH - bh) / 2 + 'px';
  }

  // Rebuilds canvases and both grids for the current size; the drawing is cleared.
  function build() {
    layout();
    const dpr = Math.min(3, globalThis.devicePixelRatio || 1);
    for (const cv of [tplCanvas, drawCanvas]) {
      cv.width = Math.round(bw * dpr);
      cv.height = Math.round(bh * dpr);
    }
    const t = tplCanvas.getContext('2d');
    t.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawTemplate(t, glyph, bw, bh, color);
    dctx = drawCanvas.getContext('2d');
    dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dctx.lineCap = 'round';
    dctx.lineJoin = 'round';
    dctx.strokeStyle = color;
    dctx.fillStyle = color;
    dctx.lineWidth = Math.min(bw, bh) * 0.12;
    // Grid: GRID cells across the longer side, board's aspect ratio. Independent of dpr.
    const long = Math.max(bw, bh);
    scale = GRID / long;
    gw = Math.max(1, Math.round(bw * scale));
    gh = Math.max(1, Math.round(bh * scale));
    const m = document.createElement('canvas');
    m.width = gw; m.height = gh;
    const mc = m.getContext('2d', { willReadFrequently: true });
    drawTemplate(mc, glyph, gw, gh, color, true);
    template = alphaCells(mc, gw, gh);
    const g = document.createElement('canvas');
    g.width = gw; g.height = gh;
    gridCtx = g.getContext('2d', { willReadFrequently: true });
    gridCtx.lineCap = 'round';
    gridCtx.lineJoin = 'round';
    gridCtx.strokeStyle = '#000';
    gridCtx.fillStyle = '#000';
    gridCtx.lineWidth = Math.min(bw, bh) * 0.12 * scale;
    clearDrawing();
  }

  function clearDrawing() {
    last.clear();
    if (dctx) dctx.clearRect(0, 0, bw, bh);
    if (gridCtx) gridCtx.clearRect(0, 0, gw, gh);
    drawn = new Uint8Array(gw * gh);
  }

  function dot(p) {
    const r = dctx.lineWidth / 2;
    dctx.beginPath(); dctx.arc(p.x, p.y, r, 0, Math.PI * 2); dctx.fill();
    gridCtx.beginPath(); gridCtx.arc(p.x * scale, p.y * scale, r * scale, 0, Math.PI * 2); gridCtx.fill();
  }
  function segment(a, b) {
    dctx.beginPath(); dctx.moveTo(a.x, a.y); dctx.lineTo(b.x, b.y); dctx.stroke();
    gridCtx.beginPath(); gridCtx.moveTo(a.x * scale, a.y * scale); gridCtx.lineTo(b.x * scale, b.y * scale); gridCtx.stroke();
  }
  function point(e) {
    const r = drawCanvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (bw / r.width), y: (e.clientY - r.top) * (bh / r.height) };
  }

  function evaluate() {
    if (locked || leaving || !life.alive) return;
    drawn = alphaCells(gridCtx, gw, gh);
    const elapsed = firstTouch === null ? 0 : Date.now() - firstTouch;
    const decision = traceDecision(coverage(template, drawn), elapsed, Date.now() - lastLift, last.size > 0);
    if (decision === 'done') pass();
    else if (decision === 'hint' && !hinted) { hinted = true; life.say('trace-hint'); }
  }

  async function pass() {
    locked = true;
    last.clear();
    ctx.setState((s) => addStars(s, 1));
    ctx.audio.sfx('sparkle');
    const slot = slotEls[passes];
    slot.classList.add('filled');
    if (!reducedMotion()) slot.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
    const star = flyStar(ICONS.star, board, jar).then(() => { if (life.alive) setJarCount(jar, ctx.state.stars); });
    const choices = PRAISES.filter((id) => id !== lastPraise);
    const praise = choices[Math.floor(Math.random() * choices.length)];
    lastPraise = praise;
    await Promise.all([life.say(praise), star, life.wait(700)]);
    if (!life.alive) return;
    passes += 1;
    if (passes >= TRACE_ATTEMPTS) {
      if (!leaving) { leaving = true; params.next(); }
      return;
    }
    clearDrawing();
    firstTouch = null;
    hinted = false;
    locked = false;
    lastPrompt = Date.now();
    prompts = 0;
  }

  function onDown(e) {
    if (locked || leaving) return;
    e.preventDefault();
    try { drawCanvas.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    if (firstTouch === null) firstTouch = Date.now();
    const p = point(e);
    last.set(e.pointerId, p);
    dot(p);
  }
  function onMove(e) {
    const prev = last.get(e.pointerId);
    if (!prev || locked) return;
    e.preventDefault();
    const p = point(e);
    segment(prev, p);
    last.set(e.pointerId, p);
  }
  function onUp(e) {
    if (last.delete(e.pointerId)) lastLift = Date.now(); // judged by the timer once the finger rests
  }
  drawCanvas.addEventListener('pointerdown', onDown);
  drawCanvas.addEventListener('pointermove', onMove);
  drawCanvas.addEventListener('pointerup', onUp);
  drawCanvas.addEventListener('pointercancel', onUp);
  erase.addEventListener('click', () => { if (!locked) clearDrawing(); });

  // Gentle reminder: nothing touched yet in this attempt, so repeat the instruction every ~12 s (a few times).
  const timer = setInterval(() => {
    evaluate();
    if (firstTouch === null && !locked && !leaving && life.alive && prompts < 3 && Date.now() - lastPrompt >= 12000) {
      prompts += 1;
      lastPrompt = Date.now();
      life.say('trace');
    }
  }, 250);
  friend.addEventListener('click', () => { if (!locked && !leaving && life.alive) life.say('trace'); });
  const onResize = () => {
    if (!life.alive) return;
    const ow = bw, oh = bh;
    layout();
    if (Math.abs(bw - ow) < 0.5 && Math.abs(bh - oh) < 0.5) return; // same size: keep the drawing
    build();
  };
  window.addEventListener('resize', onResize);

  build();
  life.say('trace');
  return () => {
    life.end();
    clearInterval(timer);
    window.removeEventListener('resize', onResize);
  };
}
