// Elen the mermaid, stages 0 (pearl in a shell) to 5 (adult with crown). Returns SVG strings.
import { INK, COL, svg, sticker, lock, eye, smooth, twinkle, bez, r1 } from './ui.js';
import { accessoryLayer, crownSVG, hasOwnCrown, mermaidPalette } from './accessories.js';

export const M = {
  skin: '#FFE1CF', skinShade: '#F9C9B4', blush: '#FFB3BE', hair: '#FF9AAE', hairDeep: '#F57E97', hairLight: '#FFC4D0',
  top: COL.lavender, tail: '#3FC1C9', tailDeep: '#2FA3B2', scale: '#9BEFD6', fin: '#B79CFF', finRib: '#E6DDFF',
};

const STAGES = {
  1: { hr: 84, th: 36, tw: 50, tl: 92, tw2: 48, hair: 0.15, er: 18, arm: 30 },
  2: { hr: 76, th: 50, tw: 54, tl: 124, tw2: 52, hair: 0.45, er: 16.5, arm: 40 },
  3: { hr: 68, th: 62, tw: 58, tl: 152, tw2: 55, hair: 0.7, er: 15, arm: 50 },
  4: { hr: 63, th: 72, tw: 62, tl: 176, tw2: 57, hair: 0.88, er: 14, arm: 58 },
  5: { hr: 60, th: 80, tw: 64, tl: 196, tw2: 58, hair: 1, er: 14, arm: 64 },
};
const GROUND = 388;

export function mermaidAnchors(stage) {
  const p = STAGES[stage];
  const cx = 200 - p.tl * 0.22;
  const wy = GROUND - p.tl * 0.5 - p.tw2 * 0.42;
  const ny = wy - p.th;
  const hy = ny - p.hr * 0.82;
  const L = p.tl;
  const tailC = [[cx, wy - 6], [cx - L * 0.06, wy + L * 0.55], [cx + L * 0.36, wy + L * 0.62], [cx + L * 0.64, wy + L * 0.26]];
  const sw = p.tw * 0.5;
  const handY = ny + 10 + p.arm;
  return {
    stage, ...p, cx, wy, ny, hy, hx: cx, sw, tailC,
    finBase: tailC[3],
    crownBase: [cx, hy - p.hr * 0.92],
    earL: [cx - p.hr * 0.93, hy + p.hr * 0.22], earR: [cx + p.hr * 0.93, hy + p.hr * 0.22],
    hairL: [cx - p.hr * 0.72, hy - p.hr * 0.55], hairR: [cx + p.hr * 0.72, hy - p.hr * 0.55],
    neck: [cx, ny + 6],
    chestY: ny + p.th * 0.28,
    handL: [cx - sw - 10, handY], handR: [cx + sw + 10, handY],
    wristL: [cx - sw - 11, handY - 12], wristR: [cx + sw + 11, handY - 12],
    k: p.hr / 60,
    kb: p.tl / 196,
  };
}

function backHair(A, pal) {
  const { hx, hy, hr, hair: h } = A;
  if (h < 0.3) {
    return `<ellipse cx="${r1(hx)}" cy="${r1(hy - hr * 0.08)}" rx="${r1(hr * 1.1)}" ry="${r1(hr * 1.02)}" fill="${M.hairDeep}" stroke="${INK}" stroke-width="3"/>`;
  }
  // One flowing mass that flares out and ends in soft waves at the sides.
  const len = hr * (0.5 + 2.0 * h);
  const side = (k) => [
    [hx + k * hr * 0.75, hy - hr * 0.82], [hx + k * hr * 1.1, hy - hr * 0.2], [hx + k * hr * 1.12, hy + hr * 0.5],
    [hx + k * hr * (1.05 + 0.15 * h), hy + len * 0.62], [hx + k * hr * (1.3 + 0.25 * h), hy + len * 0.88],
    [hx + k * hr * (1.15 + 0.2 * h), hy + len * 1.02], [hx + k * hr * (0.95 + 0.1 * h), hy + len * 0.9], [hx + k * hr * 0.8, hy + len * 1.0],
  ];
  const right = side(1), left = side(-1).reverse();
  const pts = [[hx, hy - hr * 1.06], ...right, [hx + hr * 0.45, hy + len * 0.85], [hx - hr * 0.45, hy + len * 0.85], ...left];
  let s = `<g class="tail-wave" style="transform-origin:50% 0%;animation-duration:5s">`;
  s += `<path d="${smooth(pts)}" fill="${M.hairDeep}" stroke="${INK}" stroke-width="3"/>`;
  for (const k of [-1, 1]) {
    s += `<path d="M${r1(hx + k * hr * 1.0)} ${r1(hy + hr * 0.3)}Q${r1(hx + k * hr * 0.98)} ${r1(hy + len * 0.55)} ${r1(hx + k * hr * (1.15 + 0.2 * h))} ${r1(hy + len * 0.85)}" fill="none" stroke="${pal.hair}" stroke-width="${r1(hr * 0.12)}" stroke-linecap="round"/>`;
  }
  return s + '</g>';
}

function frontHair(A, pal) {
  const { hx, hy, hr, hair: h } = A;
  // Scalloped fringe sitting on the forehead.
  const pts = [[hx - hr * 1.02, hy + hr * 0.1], [hx - hr * 0.98, hy - hr * 0.45], [hx - hr * 0.6, hy - hr * 0.9], [hx, hy - hr * 1.04],
    [hx + hr * 0.6, hy - hr * 0.9], [hx + hr * 0.98, hy - hr * 0.45], [hx + hr * 1.02, hy + hr * 0.1],
    [hx + hr * 0.8, hy - hr * 0.2], [hx + hr * 0.58, hy - hr * 0.36], [hx + hr * 0.42, hy - hr * 0.3], [hx + hr * 0.2, hy - hr * 0.48],
    [hx - hr * 0.02, hy - hr * 0.34], [hx - hr * 0.26, hy - hr * 0.5], [hx - hr * 0.5, hy - hr * 0.32], [hx - hr * 0.72, hy - hr * 0.4], [hx - hr * 0.86, hy - hr * 0.12]];
  let s = `<path d="${smooth(pts)}" fill="${pal.hair}" stroke="${INK}" stroke-width="3"/>`;
  s += `<path d="M${r1(hx - hr * 0.55)} ${r1(hy - hr * 0.72)}Q${r1(hx - hr * 0.25)} ${r1(hy - hr * 0.92)} ${r1(hx + hr * 0.08)} ${r1(hy - hr * 0.86)}" fill="none" stroke="${M.hairLight}" stroke-width="${r1(hr * 0.1)}" stroke-linecap="round"/>`;
  if (h < 0.3) {
    // Baby curl on top.
    s += `<path d="M${r1(hx + hr * 0.05)} ${r1(hy - hr * 1.0)}C${r1(hx + hr * 0.1)} ${r1(hy - hr * 1.35)} ${r1(hx + hr * 0.45)} ${r1(hy - hr * 1.3)} ${r1(hx + hr * 0.36)} ${r1(hy - hr * 1.1)}C${r1(hx + hr * 0.3)} ${r1(hy - hr * 0.98)} ${r1(hx + hr * 0.18)} ${r1(hy - hr * 1.08)} ${r1(hx + hr * 0.24)} ${r1(hy - hr * 1.14)}" fill="none" stroke="${INK}" stroke-width="${r1(hr * 0.14 + 6)}" stroke-linecap="round"/>`;
    s += `<path d="M${r1(hx + hr * 0.05)} ${r1(hy - hr * 1.0)}C${r1(hx + hr * 0.1)} ${r1(hy - hr * 1.35)} ${r1(hx + hr * 0.45)} ${r1(hy - hr * 1.3)} ${r1(hx + hr * 0.36)} ${r1(hy - hr * 1.1)}C${r1(hx + hr * 0.3)} ${r1(hy - hr * 0.98)} ${r1(hx + hr * 0.18)} ${r1(hy - hr * 1.08)} ${r1(hx + hr * 0.24)} ${r1(hy - hr * 1.14)}" fill="none" stroke="${pal.hair}" stroke-width="${r1(hr * 0.14)}" stroke-linecap="round"/>`;
    return s;
  }
  // Side locks falling in front of the shoulders, ending in a curl.
  const len = hr * (0.6 + 1.5 * h);
  for (const side of [-1, 1]) {
    const x0 = hx + side * hr * 0.92, y0 = hy - hr * 0.05;
    s += lock([[x0, y0], [x0 + side * hr * 0.28, y0 + len * 0.35], [x0 - side * hr * 0.15, y0 + len * 0.7], [x0 + side * hr * 0.22, y0 + len]], hr * 0.4, 9, pal.hair,
      ' class="tail-wave" style="transform-origin:50% 0%;animation-delay:.6s"');
    // Curl at the tip.
    const tx = x0 + side * hr * 0.22, ty = y0 + len;
    s += `<path d="M${r1(tx)} ${r1(ty - 2)}q${r1(side * hr * 0.18)} ${r1(hr * 0.06)} ${r1(side * hr * 0.12)} ${r1(-hr * 0.16)}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return s;
}

function face(A) {
  const { hx, hy, hr, er } = A;
  let s = '';
  s += `<ellipse cx="${r1(hx - hr * 0.6)}" cy="${r1(hy + hr * 0.42)}" rx="${r1(hr * 0.15)}" ry="${r1(hr * 0.09)}" fill="${M.blush}"/>`;
  s += `<ellipse cx="${r1(hx + hr * 0.6)}" cy="${r1(hy + hr * 0.42)}" rx="${r1(hr * 0.15)}" ry="${r1(hr * 0.09)}" fill="${M.blush}"/>`;
  s += eye(hx - hr * 0.37, hy + hr * 0.14, er, { lashes: -1 });
  s += eye(hx + hr * 0.37, hy + hr * 0.14, er, { lashes: 1 });
  s += `<ellipse cx="${r1(hx)}" cy="${r1(hy + hr * 0.42)}" rx="${r1(hr * 0.05)}" ry="${r1(hr * 0.035)}" fill="${M.skinShade}"/>`;
  if (A.stage <= 2) {
    s += `<path d="M${r1(hx - hr * 0.14)} ${r1(hy + hr * 0.55)}Q${r1(hx)} ${r1(hy + hr * 0.78)} ${r1(hx + hr * 0.14)} ${r1(hy + hr * 0.55)}Z" fill="#E86A86" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  } else {
    s += `<path d="M${r1(hx - hr * 0.13)} ${r1(hy + hr * 0.56)}Q${r1(hx)} ${r1(hy + hr * 0.7)} ${r1(hx + hr * 0.13)} ${r1(hy + hr * 0.56)}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return s;
}

function body(A, pal, tailAcc) {
  const { cx, ny, wy, sw, th, tw2, hr } = A;
  let s = '';
  // Neck and torso.
  s += `<rect x="${r1(cx - hr * 0.16)}" y="${r1(ny - hr * 0.3)}" width="${r1(hr * 0.32)}" height="${r1(hr * 0.4)}" fill="${M.skin}" stroke="${INK}" stroke-width="3"/>`;
  const torso = [[cx - sw, ny + 8], [cx - sw * 0.5, ny], [cx + sw * 0.5, ny], [cx + sw, ny + 8], [cx + tw2 * 0.46, wy + 4], [cx - tw2 * 0.46, wy + 4]];
  s += `<path d="${smooth(torso)}" fill="${M.skin}" stroke="${INK}" stroke-width="3"/>`;
  // Top: a soft lavender band.
  const ty = ny + th * 0.18, tb = ny + th * 0.5;
  s += `<path d="M${r1(cx - sw * 0.98)} ${r1(ty)}Q${r1(cx)} ${r1(ty - 8)} ${r1(cx + sw * 0.98)} ${r1(ty)}L${r1(cx + sw * 0.86)} ${r1(tb)}Q${r1(cx)} ${r1(tb + 6)} ${r1(cx - sw * 0.86)} ${r1(tb)}Z" fill="${M.top}" stroke="${INK}" stroke-width="3"/>`;
  s += `<path d="M${r1(cx - sw * 0.6)} ${r1(ty + 6)}Q${r1(cx - sw * 0.3)} ${r1(ty + 2)} ${r1(cx - sw * 0.1)} ${r1(ty + 3)}" fill="none" stroke="${M.finRib}" stroke-width="4" stroke-linecap="round"/>`;
  // Tail.
  const c = A.tailC;
  s += `<g class="tail-wave" style="transform-origin:30% 0%;animation-duration:5s">`;
  s += fin(A, pal);
  s += lock(c, tw2, tw2 * 0.32, pal.tail);
  // Scales: little arcs along the tail.
  for (let i = 1; i <= 6; i++) {
    const t = 0.08 + i * 0.11;
    const p = bez(c, t);
    const w = tw2 * (1 - 0.68 * Math.pow(t, 0.85)) * 0.28;
    for (const o of [-1, 1]) {
      const x = p[0] + o * w * 0.9, y = p[1] - (i % 2) * 2;
      const col = pal.scales[(i + (o > 0 ? 1 : 0)) % pal.scales.length];
      s += `<path d="M${r1(x - w * 0.55)} ${r1(y)}Q${r1(x)} ${r1(y + w * 0.8)} ${r1(x + w * 0.55)} ${r1(y)}" fill="none" stroke="${col}" stroke-width="${r1(Math.max(3, w * pal.scaleW))}" stroke-linecap="round"/>`;
    }
  }
  // Hip edge: a wavy line where the tail begins.
  const hw = tw2 * 0.5;
  s += `<path d="M${r1(cx - hw)} ${r1(wy)}Q${r1(cx - hw * 0.5)} ${r1(wy + 10)} ${r1(cx)} ${r1(wy + 2)}Q${r1(cx + hw * 0.5)} ${r1(wy + 10)} ${r1(cx + hw)} ${r1(wy)}" fill="none" stroke="${M.scale}" stroke-width="5" stroke-linecap="round"/>`;
  s += tailAcc + '</g>';
  return s;
}

function fin(A, pal) {
  const c = A.tailC;
  const [x, y] = c[3];
  const L = A.tw2 * 1.25;
  let s = '';
  // Two lobes: one sweeping up, one out to the side.
  s += lock([[x - 4, y + 4], [x + L * 0.1, y - L * 0.5], [x + L * 0.3, y - L * 0.95], [x - L * 0.05, y - L * 1.15]], A.tw2 * 0.55, 10, pal.fin);
  s += lock([[x - 4, y + 4], [x + L * 0.5, y - L * 0.1], [x + L * 0.95, y - L * 0.2], [x + L * 1.15, y + L * 0.15]], A.tw2 * 0.55, 10, pal.fin);
  s += `<path d="M${r1(x + 4)} ${r1(y - 4)}Q${r1(x + L * 0.2)} ${r1(y - L * 0.55)} ${r1(x + L * 0.1)} ${r1(y - L * 0.85)}M${r1(x + 6)} ${r1(y)}Q${r1(x + L * 0.5)} ${r1(y - L * 0.05)} ${r1(x + L * 0.85)} ${r1(y - L * 0.02)}" fill="none" stroke="${M.finRib}" stroke-width="4" stroke-linecap="round"/>`;
  return s;
}

function arms(A) {
  const { cx, ny, sw, arm } = A;
  let s = '';
  for (const side of [-1, 1]) {
    const x0 = cx + side * (sw - 4), y0 = ny + 10;
    const hand = side < 0 ? A.handL : A.handR;
    s += lock([[x0, y0], [x0 + side * 10, y0 + arm * 0.4], [hand[0] - side * 2, hand[1] - arm * 0.35], hand], 17, 14, M.skin);
    s += `<circle cx="${r1(hand[0])}" cy="${r1(hand[1])}" r="9" fill="${M.skin}" stroke="${INK}" stroke-width="3"/>`;
  }
  return s;
}

function pearlInShell() {
  const cx = 200;
  let art = '';
  // Upper shell half, opened behind the pearl.
  const ribsTop = [];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (1.05 + (i / 12) * 0.9);
    const rad = i % 2 ? 108 : 118;
    ribsTop.push([cx + Math.cos(a) * rad * 1.15, 250 + Math.sin(a) * rad * 0.95]);
  }
  art += `<path d="${smooth([[cx - 40, 262], ...ribsTop, [cx + 40, 262], [cx, 270]])}" fill="#FFC7C2" stroke="${INK}" stroke-width="3.5"/>`;
  for (let i = 1; i < 6; i++) {
    const a = Math.PI * (1.05 + (i / 6) * 0.9);
    art += `<path d="M${r1(cx + Math.cos(a) * 40)} ${r1(250 + Math.sin(a) * 30)}L${r1(cx + Math.cos(a) * 112)} ${r1(250 + Math.sin(a) * 92)}" fill="none" stroke="#F58F96" stroke-width="5" stroke-linecap="round"/>`;
  }
  art += `<ellipse cx="${cx}" cy="226" rx="84" ry="62" fill="#FFE1DC"/>`;
  // Pearl.
  art += `<circle cx="${cx}" cy="262" r="62" fill="#FFF9FF" stroke="${INK}" stroke-width="3.5"/>`;
  art += `<path d="M${cx - 50} 282Q${cx - 10} 314 ${cx + 46} 290Q${cx + 20} 322 ${cx - 14} 322Q${cx - 44} 316 ${cx - 50} 282Z" fill="${COL.lavSoft}"/>`;
  art += `<path d="M${cx - 34} 236Q${cx - 24} 214 ${cx} 208" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`;
  art += `<path d="M${cx + 22} 296Q${cx + 36} 288 ${cx + 40} 274" fill="none" stroke="${COL.pinkSoft}" stroke-width="6" stroke-linecap="round"/>`;
  // Lower shell half.
  art += `<path d="M${cx - 132} 296Q${cx - 120} 372 ${cx} 380Q${cx + 120} 372 ${cx + 132} 296Q${cx + 66} 318 ${cx} 316Q${cx - 66} 318 ${cx - 132} 296Z" fill="#FFB0AA" stroke="${INK}" stroke-width="3.5"/>`;
  for (const dx of [-80, -40, 0, 40, 80]) {
    art += `<path d="M${cx + dx * 0.9} 326Q${cx + dx} 350 ${cx + dx * 0.8} 368" fill="none" stroke="#F58F96" stroke-width="5" stroke-linecap="round"/>`;
  }
  art += twinkle(cx + 96, 170, 16, COL.sun, 'sparkle');
  art += twinkle(cx - 104, 186, 11, '#fff', 'sparkle', 0.8);
  art += `<circle cx="${cx + 120}" cy="226" r="7" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="${cx + 136}" cy="200" r="4.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`;
  return `<g class="bob">${sticker(art, { outline: 8, shadow: 6 })}</g>`;
}

// The closed shell on Dominik's meadow before Elen appears: someone is asleep inside.
export function closedShellSVG() {
  const cx = 200;
  let art = '';
  // Upper half: a scalloped dome closed over the lower half.
  const rim = [];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (1 + i / 14);
    const k = i % 2 ? 0.93 : 1;
    rim.push([cx + Math.cos(a) * 136 * k, 300 + Math.sin(a) * 128 * k]);
  }
  art += `<path d="${smooth([[cx - 132, 300], ...rim, [cx + 132, 300], [cx, 306]])}" fill="#FFC7C2" stroke="${INK}" stroke-width="3.5"/>`;
  for (let i = 1; i < 7; i++) {
    const a = Math.PI * (1 + i / 7);
    art += `<path d="M${r1(cx + Math.cos(a) * 26)} ${r1(296 + Math.sin(a) * 22)}L${r1(cx + Math.cos(a) * 118)} ${r1(300 + Math.sin(a) * 108)}" fill="none" stroke="#F58F96" stroke-width="5" stroke-linecap="round"/>`;
  }
  art += `<path d="M${cx - 60} 210Q${cx - 30} 188 ${cx + 6} 186" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>`;
  // Lower half.
  art += `<path d="M${cx - 132} 296Q${cx - 120} 372 ${cx} 380Q${cx + 120} 372 ${cx + 132} 296Q${cx + 66} 318 ${cx} 316Q${cx - 66} 318 ${cx - 132} 296Z" fill="#FFB0AA" stroke="${INK}" stroke-width="3.5"/>`;
  for (const dx of [-80, -40, 0, 40, 80]) {
    art += `<path d="M${cx + dx * 0.9} 326Q${cx + dx} 350 ${cx + dx * 0.8} 368" fill="none" stroke="#F58F96" stroke-width="5" stroke-linecap="round"/>`;
  }
  // The pearl glowing through the seam.
  art += `<ellipse cx="${cx}" cy="304" rx="34" ry="7" fill="#FFF9FF" stroke="${INK}" stroke-width="2.5"/>`;
  // Sleepy z's.
  art += `<text x="${cx + 118}" y="170" font-family="ui-rounded, system-ui, sans-serif" font-weight="800" font-size="44" fill="${COL.lavender}" stroke="${INK}" stroke-width="2" paint-order="stroke">z</text>`;
  art += `<text x="${cx + 150}" y="128" font-family="ui-rounded, system-ui, sans-serif" font-weight="800" font-size="30" fill="${COL.lavender}" stroke="${INK}" stroke-width="2" paint-order="stroke">z</text>`;
  art += twinkle(cx - 128, 200, 13, COL.sun, 'sparkle');
  return svg('40 96 330 304', `<g class="bob">${sticker(art, { outline: 8, shadow: 6 })}</g>`, 'shell-closed');
}

export function mermaidSVG(stage = 0, worn = []) {
  const s = Math.max(0, Math.min(5, stage | 0));
  if (s === 0) return svg('0 0 400 400', pearlInShell(), 'character mermaid stage-0');
  const A = mermaidAnchors(s);
  const pal = mermaidPalette(worn);
  const acc = (layer) => accessoryLayer('mermaid', worn, A, layer);
  let art = '';
  art += acc('behind');
  art += backHair(A, pal);
  art += body(A, pal, acc('tail'));
  art += acc('body');
  art += arms(A);
  art += acc('limbs');
  art += `<circle cx="${r1(A.earL[0])}" cy="${r1(A.earL[1])}" r="${r1(A.hr * 0.14)}" fill="${M.skin}" stroke="${INK}" stroke-width="3"/>`;
  art += `<circle cx="${r1(A.earR[0])}" cy="${r1(A.earR[1])}" r="${r1(A.hr * 0.14)}" fill="${M.skin}" stroke="${INK}" stroke-width="3"/>`;
  art += `<ellipse cx="${r1(A.hx)}" cy="${r1(A.hy)}" rx="${A.hr}" ry="${r1(A.hr * 0.94)}" fill="${M.skin}" stroke="${INK}" stroke-width="3"/>`;
  art += face(A);
  art += frontHair(A, pal);
  if (s === 5 && !hasOwnCrown('mermaid', worn)) art += crownSVG(A.crownBase[0], A.crownBase[1] + 6, A.hr * 0.7);
  art += acc('head');
  art += acc('front');
  return svg('0 0 400 400', `<g class="bob">${sticker(art, { outline: 8, shadow: 6 })}</g>`, `character mermaid stage-${s}`);
}
