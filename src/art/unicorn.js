// Dominik the unicorn, stages 0 (egg) to 5 (adult with crown). Returns SVG strings.
import { INK, COL, svg, sticker, lock, eye, smooth, starPath, twinkle, heartPath, r1 } from './ui.js';
import { accessoryLayer, crownSVG, hasOwnCrown, unicornPalette } from './accessories.js';

const C = {
  body: '#FDFAFF', shade: '#EDE5FF', hoof: COL.lavender, muzzle: '#FFE3F1', nostril: '#F49CC6',
  blush: '#FFC2DF', horn: COL.sun, hornLine: '#F2AE3A', earIn: '#FFC6E2',
};

// Proportions per stage: head radius, body radii, leg length/width, horn, mane/tail length, eye.
const STAGES = {
  1: { hr: 82, rx: 58, ry: 40, leg: 24, lw: 22, horn: 14, mane: 0.25, tail: 0.3, er: 18 },
  2: { hr: 74, rx: 74, ry: 48, leg: 38, lw: 24, horn: 28, mane: 0.5, tail: 0.55, er: 16.5 },
  3: { hr: 67, rx: 86, ry: 53, leg: 50, lw: 25, horn: 40, mane: 0.72, tail: 0.75, er: 15 },
  4: { hr: 62, rx: 96, ry: 57, leg: 60, lw: 27, horn: 52, mane: 0.88, tail: 0.9, er: 14 },
  5: { hr: 60, rx: 102, ry: 59, leg: 70, lw: 28, horn: 62, mane: 1, tail: 1, er: 14 },
};
const GROUND = 386;

function ellipseY(rx, ry, dx) {
  return ry * Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx)));
}

// Anchor points accessories attach to. Exported for tests / previews.
export function unicornAnchors(stage) {
  const p = STAGES[stage];
  const by = GROUND - p.leg - p.ry * 0.62;
  const tailExt = 40 + 70 * p.tail;
  // Centre the figure horizontally between tail tip and head edge.
  const bx = 200 - (p.rx * 0.72 + p.hr - (p.rx + tailExt)) / 2;
  const hx = bx + p.rx * 0.72;
  const hy = by - p.ry * 0.5 - p.hr * 0.72;
  const hornW = Math.max(9, p.hr * 0.17);
  const hornBase = [hx + p.hr * 0.04, hy - p.hr * 0.8];
  const legX = [bx - p.rx * 0.6, bx - p.rx * 0.36, bx + p.rx * 0.36, bx + p.rx * 0.6];
  return {
    stage, ...p, bx, by, hx, hy, hornW, hornBase,
    hornTip: [hornBase[0] + p.horn * 0.18, hornBase[1] - p.horn],
    earL: [hx - p.hr * 0.6, hy - p.hr * 0.72], earR: [hx + p.hr * 0.6, hy - p.hr * 0.72],
    forehead: [hx + p.hr * 0.16, hy - p.hr * 0.45],
    chin: [hx, hy + p.hr * 0.9],
    back: [bx - p.rx * 0.32, by - p.ry],
    flank: [bx - p.rx * 0.1, by],
    hooves: legX.map((x, i) => [x, GROUND, i % 2 === 1]), // [x, y, isFar]
    tailBase: [bx - p.rx * 0.9, by - p.ry * 0.3],
    tailL: tailExt,
    tailC: tailCurve(bx - p.rx * 0.9, by - p.ry * 0.3, tailExt, 0),
    maneSide: [hx - p.hr * (0.95 + 0.35 * p.mane), hy + p.hr * (0.35 + 0.6 * p.mane)],
    k: p.hr / 60,
    kb: p.rx / 100,
  };
}

function tailCurve(x, y, L, o) {
  return [[x + 8, y + o * 0.3], [x - L * 0.55, y - L * 0.35 + o], [x - L * 0.95, y + L * 0.35 + o], [x - L * 0.55 + o * 0.8, y + L * 0.95 - o * 0.4]];
}

function leg(x, top, w, fill, hoof) {
  // Slightly chubby at the top, narrowing to the ankle, then a rounded hoof.
  const tw = w * 1.18, aw = w * 0.92, ankle = GROUND - w * 0.55;
  const d = `M${r1(x - tw / 2)} ${r1(top)}C${r1(x - tw / 2)} ${r1(top + (ankle - top) * 0.5)} ${r1(x - aw / 2)} ${r1(ankle - 10)} ${r1(x - aw / 2)} ${r1(ankle)}H${r1(x + aw / 2)}C${r1(x + aw / 2)} ${r1(ankle - 10)} ${r1(x + tw / 2)} ${r1(top + (ankle - top) * 0.5)} ${r1(x + tw / 2)} ${r1(top)}Z`;
  return `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="3"/>` +
    `<path d="M${r1(x - w / 2)} ${r1(GROUND - w * 0.6)}Q${r1(x)} ${r1(GROUND - w * 0.72)} ${r1(x + w / 2)} ${r1(GROUND - w * 0.6)}V${r1(GROUND - w * 0.3)}Q${r1(x + w / 2)} ${GROUND} ${r1(x + w * 0.2)} ${GROUND}H${r1(x - w * 0.2)}Q${r1(x - w / 2)} ${GROUND} ${r1(x - w / 2)} ${r1(GROUND - w * 0.3)}Z" fill="${hoof}" stroke="${INK}" stroke-width="3"/>`;
}

function tail(A, colors) {
  const [x, y] = A.tailBase;
  const t = A.tail;
  if (A.stage === 1) {
    return lock([[x + 6, y], [x - 16, y - 18], [x - 30, y + 6], [x - 18, y + 22]], 22, 8, colors[0]) +
      lock([[x + 6, y + 4], [x - 12, y + 2], [x - 22, y + 20], [x - 8, y + 30]], 16, 6, colors[1]);
  }
  const L = 40 + 70 * t;
  let s = '';
  colors.slice(0, 3).forEach((c, i) => {
    const o = i * 10 - 10;
    s += lock(tailCurve(x, y, L, o), 30 * (0.6 + 0.4 * t) - i * 3, 5, c);
  });
  if (colors.length > 3) {
    colors.slice(3).forEach((c, i) => {
      s += lock([[x + 4, y + 6], [x - L * 0.4, y + i * 8], [x - L * 0.7, y + L * 0.5], [x - L * 0.35 + i * 6, y + L * 0.85]], 14, 4, c);
    });
  }
  return s;
}

function backMane(A, colors) {
  const { hx, hy, hr, mane: m } = A;
  if (A.stage === 1) return lock([[hx - hr * 0.1, hy - hr * 0.85], [hx - hr * 0.7, hy - hr * 0.95], [hx - hr * 1.05, hy - hr * 0.5], [hx - hr * 0.9, hy - hr * 0.1]], hr * 0.4, 8, colors[1]);
  // Locks root along the upper-back of the head and fan out down the neck; outermost drawn first.
  const n = Math.max(4, colors.length);
  let s = '';
  for (let i = n - 1; i >= 0; i--) {
    const f = i / (n - 1);
    const a = ((-95 - 65 * f) * Math.PI) / 180;
    const root = [hx + Math.cos(a) * hr * 0.82, hy + Math.sin(a) * hr * 0.82];
    const end = [hx - hr * (0.5 + 0.7 * f) - hr * 0.35 * m, hy + hr * (0.35 + 1.05 * m) + f * hr * 0.12];
    s += lock([root, [root[0] - hr * 0.75, root[1] - hr * 0.05], [end[0] - hr * 0.5, end[1] - hr * 0.55], end],
      hr * 0.46, 6, colors[i % colors.length]);
  }
  return s;
}

function forelock(A, colors) {
  const { hx, hy, hr } = A;
  const top = [hx + hr * 0.05, hy - hr * 0.86];
  let s = lock([top, [hx - hr * 0.25, hy - hr * 0.95], [hx - hr * 0.7, hy - hr * 0.65], [hx - hr * 0.72, hy - hr * 0.3]], hr * 0.42, 5, colors[0]);
  s += lock([[top[0] + hr * 0.05, top[1] + 2], [hx + hr * 0.15, hy - hr * 0.95], [hx + hr * 0.45, hy - hr * 0.8], [hx + hr * 0.42, hy - hr * 0.55]], hr * 0.28, 4, colors[colors.length > 3 ? 2 : 2 % colors.length]);
  return s;
}

function ear(x, y, hr, dir) {
  const w = hr * 0.22, h = hr * 0.42;
  const tip = [x + dir * hr * 0.12, y - h];
  return `<path d="M${r1(x - w)} ${r1(y + w * 0.6)}Q${r1(x - w * 0.9 + dir * 2)} ${r1(y - h * 0.6)} ${r1(tip[0])} ${r1(tip[1])}Q${r1(x + w * 0.9 + dir * 2)} ${r1(y - h * 0.6)} ${r1(x + w)} ${r1(y + w * 0.6)}Z" fill="${C.body}" stroke="${INK}" stroke-width="3"/>` +
    `<path d="M${r1(x - w * 0.45)} ${r1(y + w * 0.2)}Q${r1(x - w * 0.4 + dir * 2)} ${r1(y - h * 0.45)} ${r1(tip[0] - dir)} ${r1(tip[1] + h * 0.25)}Q${r1(x + w * 0.4 + dir * 2)} ${r1(y - h * 0.45)} ${r1(x + w * 0.45)} ${r1(y + w * 0.2)}Z" fill="${C.earIn}"/>`;
}

function horn(A) {
  const [x, y] = A.hornBase;
  const [tx, ty] = A.hornTip;
  const w = A.hornW;
  let s = `<path d="M${r1(x - w)} ${r1(y + 4)}Q${r1(x - w * 0.7)} ${r1(y - A.horn * 0.55)} ${r1(tx)} ${r1(ty)}Q${r1(x + w * 0.9)} ${r1(y - A.horn * 0.5)} ${r1(x + w)} ${r1(y + 4)}Z" fill="${C.horn}" stroke="${INK}" stroke-width="3"/>`;
  const bands = Math.max(1, Math.round(A.horn / 18));
  for (let i = 1; i <= bands; i++) {
    const f = i / (bands + 1);
    const yy = y - A.horn * f, half = w * (1 - f) * 0.95, xc = x + (tx - x) * f;
    s += `<path d="M${r1(xc - half)} ${r1(yy + 3)}Q${r1(xc)} ${r1(yy - 2)} ${r1(xc + half)} ${r1(yy - 5)}" fill="none" stroke="${C.hornLine}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return s;
}

function face(A) {
  const { hx, hy, hr, er } = A;
  let s = `<ellipse cx="${r1(hx - hr * 0.68)}" cy="${r1(hy + hr * 0.3)}" rx="${r1(hr * 0.15)}" ry="${r1(hr * 0.09)}" fill="${C.blush}"/>`;
  s += `<ellipse cx="${r1(hx + hr * 0.68)}" cy="${r1(hy + hr * 0.3)}" rx="${r1(hr * 0.15)}" ry="${r1(hr * 0.09)}" fill="${C.blush}"/>`;
  s += `<ellipse cx="${r1(hx)}" cy="${r1(hy + hr * 0.5)}" rx="${r1(hr * 0.56)}" ry="${r1(hr * 0.33)}" fill="${C.muzzle}" stroke="${INK}" stroke-width="2.5"/>`;
  s += `<ellipse cx="${r1(hx - hr * 0.19)}" cy="${r1(hy + hr * 0.44)}" rx="${r1(hr * 0.055)}" ry="${r1(hr * 0.075)}" fill="${C.nostril}"/>`;
  s += `<ellipse cx="${r1(hx + hr * 0.19)}" cy="${r1(hy + hr * 0.44)}" rx="${r1(hr * 0.055)}" ry="${r1(hr * 0.075)}" fill="${C.nostril}"/>`;
  s += `<path d="M${r1(hx - hr * 0.15)} ${r1(hy + hr * 0.6)}Q${r1(hx)} ${r1(hy + hr * 0.73)} ${r1(hx + hr * 0.15)} ${r1(hy + hr * 0.6)}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  s += eye(hx - hr * 0.4, hy + hr * 0.02, er, { look: er * 0.08 });
  s += eye(hx + hr * 0.4, hy + hr * 0.02, er, { look: er * 0.08 });
  return s;
}

function neck(A) {
  if (A.stage === 1) return '';
  const { bx, by, rx, ry, hx, hy, hr } = A;
  const ax = bx + rx * 0.28, ay = by - ellipseY(rx, ry, rx * 0.28);
  const dx = bx + rx * 0.93, dy = by - ellipseY(rx, ry, rx * 0.93);
  const b = [hx - hr * 0.42, hy + hr * 0.35], c = [hx + hr * 0.42, hy + hr * 0.35];
  return `<path d="M${r1(ax)} ${r1(ay)}L${r1(b[0])} ${r1(b[1])}L${r1(c[0])} ${r1(c[1])}L${r1(dx)} ${r1(dy)}L${r1(bx + rx * 0.6)} ${r1(by)}Z" fill="${C.body}"/>` +
    `<path d="M${r1(ax)} ${r1(ay)}Q${r1((ax + b[0]) / 2 + 6)} ${r1((ay + b[1]) / 2)} ${r1(b[0])} ${r1(b[1])}M${r1(dx)} ${r1(dy)}Q${r1((dx + c[0]) / 2 + 8)} ${r1((dy + c[1]) / 2 + 6)} ${r1(c[0])} ${r1(c[1])}" fill="none" stroke="${INK}" stroke-width="3"/>`;
}

function egg() {
  const cx = 200, cy = 250;
  const shape = [[cx, cy - 118], [cx + 62, cy - 86], [cx + 88, cy - 4], [cx + 72, cy + 74], [cx, cy + 104], [cx - 72, cy + 74], [cx - 88, cy - 4], [cx - 62, cy - 86]];
  let art = '';
  // Cloud nest behind and in front of the egg.
  const nestBack = [[96, 330], [104, 300], [140, 292], [170, 304], [230, 304], [262, 292], [298, 302], [306, 332], [270, 352], [200, 356], [130, 352]];
  art += `<path d="${smooth(nestBack)}" fill="${COL.lavSoft}" stroke="${INK}" stroke-width="3"/>`;
  art += `<path d="${smooth(shape)}" fill="#FFF8FD" stroke="${INK}" stroke-width="3.5"/>`;
  // Rainbow zigzag band and spots.
  const band = (y, c, h) => {
    let d = `M${cx - 90} ${y}`;
    for (let i = 0; i <= 8; i++) d += `L${cx - 90 + i * 22.5} ${y + (i % 2 ? -h : h)}`;
    d += `L${cx + 90} ${y + 16}`;
    for (let i = 8; i >= 0; i--) d += `L${cx - 90 + i * 22.5} ${y + 16 + (i % 2 ? -h : h)}`;
    return `<path d="${d}Z" fill="${c}"/>`;
  };
  art += `<g clip-path="url(#egg-clip-u)">${band(cy - 10, COL.pink, 9)}${band(cy + 6, COL.sun, 9)}${band(cy + 22, COL.mint, 9)}${band(cy + 38, COL.lavender, 9)}</g>`;
  art += `<path d="${smooth(shape)}" fill="none" stroke="${INK}" stroke-width="3.5"/>`;
  art += `<path d="${heartPath(cx - 30, cy - 62, 12)}" fill="${COL.pink}" stroke="${INK}" stroke-width="2.5"/>`;
  art += `<path d="${starPath(cx + 34, cy - 52, 13)}" fill="${COL.sun}" stroke="${INK}" stroke-width="2.5"/>`;
  art += `<circle cx="${cx + 8}" cy="${cy - 88}" r="6" fill="${COL.mint}" stroke="${INK}" stroke-width="2.5"/>`;
  art += `<circle cx="${cx - 44}" cy="${cy + 70}" r="7" fill="${COL.lavender}" stroke="${INK}" stroke-width="2.5"/>`;
  art += `<circle cx="${cx + 40}" cy="${cy + 74}" r="5" fill="${COL.pink}" stroke="${INK}" stroke-width="2.5"/>`;
  // Pearly sheen.
  art += `<path d="M${cx - 52} ${cy - 50}Q${cx - 46} ${cy - 86} ${cx - 16} ${cy - 100}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`;
  const nestFront = [[86, 350], [100, 326], [136, 330], [160, 318], [200, 330], [240, 318], [266, 330], [302, 326], [314, 352], [284, 376], [200, 382], [116, 376]];
  art += `<path d="${smooth(nestFront)}" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
  art += twinkle(300, 150, 16, COL.sun, 'sparkle');
  art += twinkle(102, 196, 11, COL.pink, 'sparkle', 0.8);
  return `<defs><clipPath id="egg-clip-u"><path d="${smooth(shape)}"/></clipPath></defs><g class="bob">${sticker(art, { outline: 8, shadow: 6 })}</g>`;
}

export function unicornSVG(stage = 0, worn = []) {
  const s = Math.max(0, Math.min(5, stage | 0));
  if (s === 0) return svg('0 0 400 400', egg(), 'character unicorn stage-0');
  const A = unicornAnchors(s);
  const pal = unicornPalette(worn);
  const acc = (layer) => accessoryLayer('unicorn', worn, A, layer);
  let art = '';
  art += acc('behind');
  art += `<g class="tail-wave" style="transform-origin:100% 0%">${tail(A, pal.tail)}${acc('tail')}</g>`;
  // Legs tuck under the body, far pair a shade darker.
  for (const [x, , far] of [...A.hooves].sort((a, b) => b[2] - a[2])) art += far ? leg(x, A.by, A.lw * 0.94, C.shade, '#9F86EA') : leg(x, A.by, A.lw, C.body, C.hoof);
  art += `<ellipse cx="${r1(A.bx)}" cy="${r1(A.by)}" rx="${A.rx}" ry="${A.ry}" fill="${C.body}" stroke="${INK}" stroke-width="3"/>`;
  art += `<ellipse cx="${r1(A.bx - A.rx * 0.05)}" cy="${r1(A.by + A.ry * 0.45)}" rx="${r1(A.rx * 0.68)}" ry="${r1(A.ry * 0.32)}" fill="${C.shade}"/>`;
  art += acc('limbs');
  art += neck(A);
  art += `<g class="tail-wave" style="transform-origin:100% 0%;animation-delay:.6s;animation-duration:5s">${backMane(A, pal.mane)}${acc('mane')}</g>`;
  art += acc('body');
  art += ear(A.earL[0], A.earL[1], A.hr, -1);
  art += ear(A.earR[0], A.earR[1], A.hr, 1);
  art += `<ellipse cx="${r1(A.hx)}" cy="${r1(A.hy)}" rx="${A.hr}" ry="${r1(A.hr * 0.9)}" fill="${C.body}" stroke="${INK}" stroke-width="3"/>`;
  art += face(A);
  art += forelock(A, pal.mane);
  art += horn(A);
  if (s === 5 && !hasOwnCrown('unicorn', worn)) art += crownSVG(A.hornBase[0] - 2, A.hornBase[1] + 8, A.hr * 0.72);
  art += acc('head');
  art += acc('front');
  return svg('0 0 400 400', `<g class="bob">${sticker(art, { outline: 8, shadow: 6 })}</g>`, `character unicorn stage-${s}`);
}
