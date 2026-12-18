// Backgrounds as layered paper cut-outs: flat shapes, no gradients, 3–4 layers.
// viewBox 1600×1000 with "slice" so the scene fills landscape and portrait iPads.
import { INK, COL, smooth, lock, r1 } from './ui.js';

const W = 1600, H = 1000;

// Each paper layer casts a soft shadow onto the layer behind it.
function paper(d, fill, lift = 10) {
  return `<path d="${d}" transform="translate(0 -${lift})" fill="${INK}" opacity=".10"/><path d="${d}" fill="${fill}"/>`;
}

// A rolling hill line from left to right, closed at the bottom of the scene.
function hills(baseY, bumps, amp, phase = 0) {
  const pts = [];
  const n = bumps * 2;
  for (let i = 0; i <= n; i++) {
    const x = -60 + (i / n) * (W + 120);
    pts.push([x, baseY - (i % 2 ? amp : amp * 0.2) * (0.75 + 0.25 * Math.sin(i * 1.7 + phase))]);
  }
  const top = smooth(pts, false).slice(1);
  return `M${top}L${W + 60} ${H + 20}L-60 ${H + 20}Z`;
}

function cloud(x, y, s) {
  const pts = [[x - 1.0 * s, y + 0.25 * s], [x - 0.85 * s, y - 0.15 * s], [x - 0.45 * s, y - 0.3 * s], [x - 0.2 * s, y - 0.62 * s], [x + 0.22 * s, y - 0.55 * s],
    [x + 0.45 * s, y - 0.28 * s], [x + 0.85 * s, y - 0.2 * s], [x + 1.0 * s, y + 0.25 * s]];
  return paper(smooth(pts), '#fff', 6);
}

function meadowFlower(x, y, s, petal) {
  let out = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    out += `<circle cx="${r1(x + Math.cos(a) * s * 0.6)}" cy="${r1(y + Math.sin(a) * s * 0.6)}" r="${r1(s * 0.5)}" fill="${petal}"/>`;
  }
  return out + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(s * 0.4)}" fill="${COL.sun}"/>`;
}

function meadow() {
  let s = `<rect width="${W}" height="${H}" fill="${COL.sky}"/>`;
  // Sun with a paper halo.
  s += `<circle cx="1330" cy="170" r="120" fill="#FFF3C4"/><circle cx="1330" cy="170" r="82" fill="#FFE38F"/>`;
  // Flat rainbow arcs, half hidden by the far hills.
  const bands = ['#FFC2DF', '#FFE7A8', '#C3F2DF', '#D9CCFF'];
  bands.forEach((c, i) => {
    const r = 420 - i * 46;
    s += `<path d="M${330 - r} 660A${r} ${r} 0 0 1 ${330 + r} 660" fill="none" stroke="${c}" stroke-width="46"/>`;
  });
  s += cloud(260, 190, 110) + cloud(820, 120, 80) + cloud(1120, 300, 64);
  s += paper(hills(600, 5, 120, 0.3), '#BDEFCB', 8);
  s += paper(hills(700, 4, 110, 1.9), '#9EE6B8', 12);
  s += paper(hills(820, 3, 80, 3.1), '#6FCF97', 14);
  // Tiny flowers scattered on the nearest hill (kept off the centre where the character stands).
  const flowers = [[120, 900, '#fff'], [230, 950, '#FFC2DF'], [360, 880, '#fff'], [1240, 890, '#FFC2DF'], [1380, 940, '#fff'], [1490, 880, '#E6DDFF'], [560, 960, '#E6DDFF'], [1060, 960, '#fff']];
  for (const [x, y, c] of flowers) s += meadowFlower(x, y, 15, c);
  // Grass tufts.
  for (const x of [80, 300, 470, 1150, 1320, 1530]) {
    s += `<path d="M${x} 1000q6-34 14-44q-2 26 6 44q8-30 20-38q-8 22-4 38z" fill="#58B985"/>`;
  }
  return s;
}

function coral(x, y, s, fill) {
  const d = `M${x} ${y}q${r1(-s * 0.1)} ${r1(-s * 0.5)} ${r1(-s * 0.45)} ${r1(-s * 0.8)}M${x} ${r1(y - s * 0.35)}q${r1(s * 0.3)} ${r1(-s * 0.3)} ${r1(s * 0.35)} ${r1(-s * 0.85)}` +
    `M${r1(x - s * 0.22)} ${r1(y - s * 0.55)}q${r1(-s * 0.3)} ${r1(-s * 0.05)} ${r1(-s * 0.42)} ${r1(-s * 0.3)}M${r1(x + s * 0.2)} ${r1(y - s * 0.62)}q${r1(s * 0.3)} ${r1(-s * 0.05)} ${r1(s * 0.4)} ${r1(-s * 0.32)}`;
  return `<path d="${d}" transform="translate(0 -8)" fill="none" stroke="${INK}" stroke-width="${r1(s * 0.2)}" stroke-linecap="round" opacity=".1"/>` +
    `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${r1(s * 0.2)}" stroke-linecap="round"/>`;
}

function seaweed(x, y, h, fill) {
  // Flat paper strip: same tapered lock used for hair, without the ink outline.
  return lock([[x, y], [x - h * 0.25, y - h * 0.35], [x + h * 0.25, y - h * 0.65], [x - h * 0.05, y - h]], h * 0.16, 6, fill).replace(/ stroke="[^"]*" stroke-width="[^"]*"/, '');
}

function reef() {
  let s = `<rect width="${W}" height="${H}" fill="${COL.sea1}"/>`;
  // Light shafts from the surface: paper strips, slightly lighter than the water.
  for (const [x, w] of [[180, 90], [520, 60], [980, 110], [1360, 70]]) {
    s += `<path d="M${x} 0h${w}l${w * 1.6} 700h-${w * 1.4}z" fill="#A5E6F0"/>`;
  }
  // Surface ripple band.
  s += paper(`M-60 0H${W + 60}V70${Array.from({ length: 9 }, (_, i) => `Q${W + 60 - i * 200 - 100} ${i % 2 ? 50 : 100} ${W + 60 - (i + 1) * 200} 70`).join('')}Z`, '#B9EEF5', 0);
  s += paper(hills(640, 4, 150, 0.8), COL.sea2, 10);
  // Distant deep rocks.
  s += paper(smooth([[40, 700], [90, 560], [190, 520], [260, 600], [300, 700]]), COL.sea3, 8);
  s += paper(smooth([[1300, 700], [1350, 540], [1450, 500], [1540, 580], [1580, 700]]), COL.sea3, 8);
  s += seaweed(150, 830, 260, '#5FD3A8') + seaweed(230, 840, 200, '#7FE3C4') + seaweed(1420, 830, 280, '#5FD3A8') + seaweed(1500, 850, 190, '#7FE3C4');
  s += coral(330, 860, 150, COL.coral) + coral(1260, 860, 170, '#FFB3C7') + coral(1110, 880, 100, COL.coral);
  s += paper(hills(860, 3, 70, 2.2), COL.sand, 12);
  // Pebbles and a starfish-coloured shell on the sand.
  s += `<ellipse cx="420" cy="930" rx="34" ry="16" fill="#F7D28F"/><ellipse cx="1180" cy="950" rx="26" ry="12" fill="#F7D28F"/><ellipse cx="1480" cy="925" rx="18" ry="9" fill="#F7D28F"/>`;
  // Bubbles drifting up the sides.
  for (const [x, y, r] of [[90, 420, 16], [120, 330, 10], [70, 260, 7], [1520, 380, 18], [1490, 290, 11], [1540, 220, 7], [760, 160, 8]]) {
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#E8FBFF" opacity=".75"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r1(r * 0.28)}" fill="#fff"/>`;
  }
  return s;
}

export function sceneSVG(name) {
  const inner = name === 'reef' ? reef() : meadow();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" class="scene scene-${name === 'reef' ? 'reef' : 'meadow'}" aria-hidden="true">${inner}</svg>`;
}
