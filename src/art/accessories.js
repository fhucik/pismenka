// Accessory stickers for Dominik (unicorn) and Elen (mermaid).
// Each accessory is a layer drawn from the character's anchor points, so it fits every stage 1–5.
// Layers, back to front: behind, tail, limbs, mane (unicorn), body, head, front.
import { INK, COL, RAINBOW, smooth, starPath, heartPath, twinkle, bez, r1 } from './ui.js';

const GOLD = COL.sun, GOLD_DEEP = '#F2AE3A';
const P = (x, y) => `${r1(x)} ${r1(y)}`;

// ---------- small reusable pieces ----------

function bow(x, y, s, fill, knot = fill) {
  return `<path d="M${P(x, y)}C${P(x - s * 0.5, y + s * 0.6)} ${P(x - s * 0.5, y + s)} ${P(x - s * 0.7, y + s * 1.1)}L${P(x - s * 0.35, y + s * 1.05)}L${P(x - s * 0.15, y + s * 1.3)}C${P(x - s * 0.1, y + s * 0.9)} ${P(x - s * 0.05, y + s * 0.5)} ${P(x, y)}Z" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>` +
    `<path d="M${P(x, y)}C${P(x + s * 0.5, y + s * 0.6)} ${P(x + s * 0.5, y + s)} ${P(x + s * 0.7, y + s * 1.1)}L${P(x + s * 0.35, y + s * 1.05)}L${P(x + s * 0.15, y + s * 1.3)}C${P(x + s * 0.1, y + s * 0.9)} ${P(x + s * 0.05, y + s * 0.5)} ${P(x, y)}Z" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>` +
    `<path d="M${P(x, y)}C${P(x - s * 1.2, y - s * 0.9)} ${P(x - s * 1.4, y + s * 0.8)} ${P(x, y)}Z" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>` +
    `<path d="M${P(x, y)}C${P(x + s * 1.2, y - s * 0.9)} ${P(x + s * 1.4, y + s * 0.8)} ${P(x, y)}Z" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>` +
    `<path d="M${P(x - s * 0.75, y - s * 0.1)}Q${P(x - s * 0.55, y - s * 0.3)} ${P(x - s * 0.35, y - s * 0.2)}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>` +
    `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(s * 0.26)}" ry="${r1(s * 0.3)}" fill="${knot}" stroke="${INK}" stroke-width="2.5"/>`;
}

function flower(x, y, r, petal, center = GOLD) {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    s += `<circle cx="${r1(x + Math.cos(a) * r * 0.62)}" cy="${r1(y + Math.sin(a) * r * 0.62)}" r="${r1(r * 0.5)}" fill="${petal}" stroke="${INK}" stroke-width="2.2"/>`;
  }
  return s + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.36)}" fill="${center}" stroke="${INK}" stroke-width="2.2"/>`;
}

function gem(x, y, s, fill) {
  return `<path d="M${P(x, y - s)}L${P(x + s * 0.8, y)}L${P(x, y + s)}L${P(x - s * 0.8, y)}Z" fill="${fill}" stroke="${INK}" stroke-width="2.2"/>` +
    `<path d="M${P(x - s * 0.25, y - s * 0.35)}L${P(x, y - s * 0.6)}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
}

function pearl(x, y, r) {
  return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#FFF7FC" stroke="${INK}" stroke-width="2"/>` +
    `<circle cx="${r1(x - r * 0.3)}" cy="${r1(y - r * 0.3)}" r="${r1(r * 0.3)}" fill="#fff"/>`;
}

function chainArc(x0, y0, cx, cy, x1, y1, w = 2.5, color = GOLD_DEEP) {
  return `<path d="M${P(x0, y0)}Q${P(cx, cy)} ${P(x1, y1)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
}

function beadsOnArc(x0, y0, cx, cy, x1, y1, n, r, colors) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    const c = colors[i % colors.length];
    s += c === 'pearl' ? pearl(x, y, r) : `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
  }
  return s;
}

export function crownSVG(x, y, w) {
  const h = w * 0.62;
  const d = `M${P(x - w / 2, y)}L${P(x - w * 0.56, y - h * 0.8)}L${P(x - w * 0.27, y - h * 0.42)}L${P(x, y - h)}L${P(x + w * 0.27, y - h * 0.42)}L${P(x + w * 0.56, y - h * 0.8)}L${P(x + w / 2, y)}Q${P(x, y + h * 0.18)} ${P(x - w / 2, y)}Z`;
  return `<path d="${d}" fill="${GOLD}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
    `<circle cx="${r1(x - w * 0.56)}" cy="${r1(y - h * 0.86)}" r="${r1(w * 0.07)}" fill="${COL.pink}" stroke="${INK}" stroke-width="2"/>` +
    `<circle cx="${r1(x)}" cy="${r1(y - h * 1.06)}" r="${r1(w * 0.08)}" fill="${COL.mint}" stroke="${INK}" stroke-width="2"/>` +
    `<circle cx="${r1(x + w * 0.56)}" cy="${r1(y - h * 0.86)}" r="${r1(w * 0.07)}" fill="${COL.lavender}" stroke="${INK}" stroke-width="2"/>` +
    gem(x, y - h * 0.3, w * 0.1, COL.pink) +
    `<path d="M${P(x - w * 0.36, y - h * 0.2)}L${P(x - w * 0.4, y - h * 0.5)}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
}

function shell(x, y, s, fill = '#FFC7C2', rib = '#F58F96', rot = 0) {
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (1.08 + (i / 8) * 0.84);
    const rad = i % 2 ? s * 0.9 : s;
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
  }
  const d = smooth([[x - s * 0.22, y + s * 0.12], ...pts, [x + s * 0.22, y + s * 0.12], [x, y + s * 0.2]]);
  let ribs = '';
  for (let i = 1; i < 4; i++) {
    const a = Math.PI * (1.08 + (i / 4) * 0.84);
    ribs += `M${P(x + Math.cos(a) * s * 0.25, y + Math.sin(a) * s * 0.2)}L${P(x + Math.cos(a) * s * 0.75, y + Math.sin(a) * s * 0.75)}`;
  }
  return `<g transform="rotate(${rot} ${r1(x)} ${r1(y)})"><path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>` +
    `<path d="${ribs}" fill="none" stroke="${rib}" stroke-width="2.5" stroke-linecap="round"/></g>`;
}

function hoofPath(x, ground, w) {
  return `M${P(x - w / 2 - 1, ground - w * 0.6)}H${r1(x + w / 2 + 1)}V${r1(ground - w * 0.3)}Q${P(x + w / 2 + 1, ground)} ${P(x + w * 0.2, ground)}H${r1(x - w * 0.2)}Q${P(x - w / 2 - 1, ground)} ${P(x - w / 2 - 1, ground - w * 0.3)}Z`;
}

function cloudPuff(x, y, w) {
  const r = w * 0.36;
  const pts = [[x - w * 0.75, y + r * 0.4], [x - w * 0.8, y - r * 0.3], [x - w * 0.4, y - r * 1.05], [x, y - r * 1.25], [x + w * 0.4, y - r * 1.05], [x + w * 0.8, y - r * 0.3], [x + w * 0.75, y + r * 0.4], [x, y + r * 0.75]];
  return `<path d="${smooth(pts)}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`;
}

function butterfly(x, y, s) {
  return `<path d="M${P(x, y)}C${P(x - s * 1.1, y - s * 1.3)} ${P(x - s * 1.5, y - s * 0.1)} ${P(x - s * 0.2, y + s * 0.05)}Z" fill="${COL.lavender}" stroke="${INK}" stroke-width="2.5"/>` +
    `<path d="M${P(x, y)}C${P(x + s * 1.1, y - s * 1.3)} ${P(x + s * 1.5, y - s * 0.1)} ${P(x + s * 0.2, y + s * 0.05)}Z" fill="${COL.lavender}" stroke="${INK}" stroke-width="2.5"/>` +
    `<path d="M${P(x, y + s * 0.05)}C${P(x - s * 0.9, y + s * 0.2)} ${P(x - s * 0.8, y + s * 0.95)} ${P(x - s * 0.1, y + s * 0.35)}Z" fill="${COL.pink}" stroke="${INK}" stroke-width="2.5"/>` +
    `<path d="M${P(x, y + s * 0.05)}C${P(x + s * 0.9, y + s * 0.2)} ${P(x + s * 0.8, y + s * 0.95)} ${P(x + s * 0.1, y + s * 0.35)}Z" fill="${COL.pink}" stroke="${INK}" stroke-width="2.5"/>` +
    `<circle cx="${r1(x - s * 0.62)}" cy="${r1(y - s * 0.42)}" r="${r1(s * 0.16)}" fill="#fff"/><circle cx="${r1(x + s * 0.62)}" cy="${r1(y - s * 0.42)}" r="${r1(s * 0.16)}" fill="#fff"/>` +
    `<ellipse cx="${r1(x)}" cy="${r1(y + s * 0.1)}" rx="${r1(s * 0.13)}" ry="${r1(s * 0.48)}" fill="${INK}"/>` +
    `<path d="M${P(x - s * 0.05, y - s * 0.3)}Q${P(x - s * 0.2, y - s * 0.75)} ${P(x - s * 0.4, y - s * 0.8)}M${P(x + s * 0.05, y - s * 0.3)}Q${P(x + s * 0.2, y - s * 0.75)} ${P(x + s * 0.4, y - s * 0.8)}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
}

function wing(x, y, s, fill, rib, flip = 1) {
  const up = [[x, y], [x - flip * s * 0.3, y - s * 0.7], [x - flip * s * 0.9, y - s * 1.15], [x - flip * s * 1.3, y - s * 0.95], [x - flip * s * 1.15, y - s * 0.45], [x - flip * s * 0.55, y - s * 0.05]];
  const low = [[x, y + s * 0.02], [x - flip * s * 0.75, y + s * 0.05], [x - flip * s * 1.0, y + s * 0.4], [x - flip * s * 0.7, y + s * 0.62], [x - flip * s * 0.2, y + s * 0.3]];
  return `<path d="${smooth(low)}" fill="${fill}" stroke="${INK}" stroke-width="3"/>` +
    `<path d="${smooth(up)}" fill="${fill}" stroke="${INK}" stroke-width="3"/>` +
    `<path d="M${P(x - flip * s * 0.15, y - s * 0.1)}Q${P(x - flip * s * 0.6, y - s * 0.55)} ${P(x - flip * s * 1.05, y - s * 0.8)}M${P(x - flip * s * 0.15, y + s * 0.08)}Q${P(x - flip * s * 0.5, y + s * 0.2)} ${P(x - flip * s * 0.75, y + s * 0.38)}" fill="none" stroke="${rib}" stroke-width="3.5" stroke-linecap="round"/>` +
    `<circle cx="${r1(x - flip * s * 0.95)}" cy="${r1(y - s * 0.55)}" r="${r1(s * 0.09)}" fill="#fff"/>`;
}

function dolphin(x, y, s) {
  const body = [[x - s * 1.1, y + s * 0.2], [x - s * 0.7, y - s * 0.35], [x, y - s * 0.55], [x + s * 0.6, y - s * 0.4], [x + s * 0.95, y - s * 0.12], [x + s * 1.35, y - s * 0.02],
    [x + s * 0.95, y + s * 0.18], [x + s * 0.3, y + s * 0.32], [x - s * 0.5, y + s * 0.38]];
  let d = `<path d="M${P(x - s * 1.05, y + s * 0.22)}L${P(x - s * 1.55, y - s * 0.05)}Q${P(x - s * 1.4, y + s * 0.25)} ${P(x - s * 1.6, y + s * 0.5)}Z" fill="#8CCBFF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  d += `<path d="M${P(x - s * 0.05, y - s * 0.5)}Q${P(x - s * 0.3, y - s * 0.95)} ${P(x - s * 0.55, y - s * 0.9)}Q${P(x - s * 0.35, y - s * 0.6)} ${P(x - s * 0.4, y - s * 0.4)}Z" fill="#8CCBFF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  d += `<path d="${smooth(body)}" fill="#8CCBFF" stroke="${INK}" stroke-width="2.8"/>`;
  d += `<path d="M${P(x - s * 0.6, y + s * 0.3)}Q${P(x + s * 0.2, y + s * 0.05)} ${P(x + s * 1.2, y + s * 0.05)}Q${P(x + s * 0.8, y + s * 0.26)} ${P(x + s * 0.2, y + s * 0.3)}Z" fill="#DDF1FF"/>`;
  d += `<path d="M${P(x + s * 0.1, y + s * 0.12)}Q${P(x - s * 0.05, y + s * 0.5)} ${P(x - s * 0.3, y + s * 0.55)}Q${P(x - s * 0.15, y + s * 0.3)} ${P(x - s * 0.15, y + s * 0.18)}Z" fill="#6DB6F2" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
  d += `<circle cx="${r1(x + s * 0.62)}" cy="${r1(y - s * 0.18)}" r="${r1(s * 0.11)}" fill="${INK}"/><circle cx="${r1(x + s * 0.65)}" cy="${r1(y - s * 0.22)}" r="${r1(s * 0.04)}" fill="#fff"/>`;
  d += `<path d="M${P(x + s * 0.95, y + s * 0.06)}Q${P(x + s * 1.1, y + s * 0.14)} ${P(x + s * 1.25, y + s * 0.06)}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
  d += `<ellipse cx="${r1(x + s * 0.72)}" cy="${r1(y + s * 0.02)}" rx="${r1(s * 0.1)}" ry="${r1(s * 0.06)}" fill="${COL.pinkSoft}"/>`;
  return d;
}

// ---------- Dominik's accessories ----------

const UNICORN_ART = {
  'pink-bow': { layer: 'head', grow: [1.8, (A) => [A.earR[0] + A.hr * 0.06, A.earR[1] + A.hr * 0.08]], draw: (A) => bow(A.earR[0] + A.hr * 0.06, A.earR[1] + A.hr * 0.08, A.hr * 0.24, COL.pink, '#FF6FB5') },
  'star-forehead': { layer: 'head', grow: [1.9, (A) => A.forehead], draw: (A) => `<path d="${starPath(A.forehead[0], A.forehead[1], A.hr * 0.14)}" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>` },
  'rainbow-mane': { layer: 'front', palette: true, draw: (A) => twinkle(A.maneSide[0] - A.hr * 0.1, A.maneSide[1] - A.hr * 0.5, A.hr * 0.16, '#fff', 'sparkle', 0.4) },
  'fairy-wings': {
    layer: 'behind', draw: (A) => {
      const x = A.back[0] - A.rx * 0.05, y = A.back[1] + A.ry * 0.25, s = 78 * Math.max(0.85, A.kb);
      return wing(x + 16, y - 6, s * 0.82, '#C9F3E6', COL.mint, -1) + wing(x, y, s, '#E2D6FF', COL.lavender, 1);
    },
  },
  'flower-wreath': {
    layer: 'head', draw: (A) => {
      const cols = [COL.pink, COL.sun, '#fff', COL.lavender, COL.pink, COL.sun];
      let s = '';
      for (let i = 0; i < 6; i++) {
        const t = -1 + (i / 5) * 2;
        const x = A.hx + t * A.hr * 0.7, y = A.hy - A.hr * 0.6 - (1 - t * t) * A.hr * 0.18;
        if (i < 5) s += `<ellipse cx="${r1(x + A.hr * 0.14)}" cy="${r1(y + A.hr * 0.06)}" rx="${r1(A.hr * 0.1)}" ry="${r1(A.hr * 0.05)}" fill="#7DDBA3" stroke="${INK}" stroke-width="2" transform="rotate(-20 ${r1(x + A.hr * 0.14)} ${r1(y + A.hr * 0.06)})"/>`;
        s += flower(x, y, A.hr * 0.13, cols[i]);
      }
      return s;
    },
  },
  'heart-necklace': {
    layer: 'body', draw: (A) => {
      const { hx, hy, hr } = A;
      return chainArc(hx - hr * 0.55, hy + hr * 0.6, hx, hy + hr * 1.25, hx + hr * 0.55, hy + hr * 0.6, 5) +
        `<path d="${heartPath(hx, hy + hr * 1.08, hr * 0.28)}" fill="${COL.pink}" stroke="${INK}" stroke-width="3"/>`;
    },
  },
  'glitter-hooves': {
    layer: 'limbs', draw: (A) => A.hooves.map(([x, g]) => `<path d="${hoofPath(x, g, A.lw)}" fill="#FFB8DD" stroke="${INK}" stroke-width="3"/>` +
      `<circle cx="${r1(x - A.lw * 0.2)}" cy="${r1(g - A.lw * 0.35)}" r="3.6" fill="#fff"/><circle cx="${r1(x + A.lw * 0.18)}" cy="${r1(g - A.lw * 0.2)}" r="3.2" fill="${GOLD}"/><circle cx="${r1(x + A.lw * 0.05)}" cy="${r1(g - A.lw * 0.5)}" r="2.6" fill="#fff"/>`).join('') +
      twinkle(A.hooves[3][0] + A.lw * 0.9, A.hooves[3][1] - A.lw * 1.1, 16, '#fff', 'sparkle', 0.5) + twinkle(A.hooves[0][0] - A.lw * 0.9, A.hooves[0][1] - A.lw * 1.2, 12, GOLD, 'sparkle', 1),
  },
  'moon-charm': {
    layer: 'front', grow: [2, (A) => [A.maneSide[0] + A.hr * 0.05, A.maneSide[1] - A.hr * 0.3]], draw: (A) => {
      const [x, y] = A.maneSide; const s = A.hr * 0.18;
      const mx = x + A.hr * 0.05, my = y - A.hr * 0.3;
      return `<path d="M${P(mx + s * 0.2, my - s)}A${r1(s)} ${r1(s)} 0 1 0 ${P(mx + s * 0.2, my + s)}A${r1(s * 0.75)} ${r1(s * 0.75)} 0 1 1 ${P(mx + s * 0.2, my - s)}Z" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>` +
        `<circle cx="${r1(mx - s * 0.45)}" cy="${r1(my - s * 0.2)}" r="${r1(s * 0.12)}" fill="#fff"/>`;
    },
  },
  'butterfly-clip': { layer: 'head', grow: [1.9, (A) => [A.hx - A.hr * 0.8, A.hy - A.hr * 0.42]], draw: (A) => butterfly(A.hx - A.hr * 0.8, A.hy - A.hr * 0.42, A.hr * 0.2) },
  'sparkly-saddle': {
    layer: 'body', draw: (A) => {
      const { rx, ry, bx, by } = A; const cx = A.back[0], w = rx * 0.42, depth = ry * 0.75;
      const edge = (x) => by - ry * Math.sqrt(Math.max(0, 1 - ((x - bx) * (x - bx)) / (rx * rx))) - 3;
      const top = [];
      for (let i = 0; i <= 4; i++) { const x = cx - w + (i / 4) * w * 2; top.push([x, edge(x)]); }
      const bottom = [[cx + w * 1.04, edge(cx + w) + depth * 0.8], [cx + w * 0.55, edge(cx + w * 0.5) + depth], [cx, edge(cx) + depth * 1.06],
        [cx - w * 0.55, edge(cx - w * 0.5) + depth], [cx - w * 1.04, edge(cx - w) + depth * 0.8]];
      let s = `<path d="${smooth([...top, ...bottom])}" fill="${COL.lavender}" stroke="${INK}" stroke-width="3"/>`;
      // Scalloped pink trim along the hem.
      for (let i = 0; i < bottom.length - 1; i++) {
        for (const t of [0.25, 0.75]) {
          const x = bottom[i][0] + (bottom[i + 1][0] - bottom[i][0]) * t, y = bottom[i][1] + (bottom[i + 1][1] - bottom[i][1]) * t;
          s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(5 * Math.max(0.8, A.kb))}" fill="${COL.pink}" stroke="${INK}" stroke-width="2"/>`;
        }
      }
      // Little seat on top.
      s += `<path d="M${P(cx - w * 0.5, edge(cx - w * 0.5) + 2)}Q${P(cx - w * 0.55, edge(cx) - ry * 0.28)} ${P(cx - w * 0.3, edge(cx) - ry * 0.16)}Q${P(cx, edge(cx) - 4)} ${P(cx + w * 0.3, edge(cx) - ry * 0.16)}Q${P(cx + w * 0.55, edge(cx) - ry * 0.28)} ${P(cx + w * 0.5, edge(cx + w * 0.5) + 2)}Z" fill="${COL.pink}" stroke="${INK}" stroke-width="2.5"/>`;
      s += `<path d="${starPath(cx, edge(cx) + depth * 0.5, 9 * Math.max(0.8, A.kb))}" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>`;
      s += `<circle cx="${r1(cx - w * 0.55)}" cy="${r1(edge(cx) + depth * 0.45)}" r="2.6" fill="#fff"/><circle cx="${r1(cx + w * 0.6)}" cy="${r1(edge(cx) + depth * 0.4)}" r="2.6" fill="#fff"/>`;
      return s;
    },
  },
  'rainbow-tail': { layer: 'tail', palette: true, draw: (A) => twinkle(A.tailBase[0] - A.tailL * 0.7, A.tailBase[1] + A.tailL * 0.15, 10, '#fff', 'sparkle', 1.1) },
  'cloud-slippers': { layer: 'limbs', draw: (A) => A.hooves.map(([x, g]) => cloudPuff(x, g - A.lw * 0.8, A.lw * 1.05)).join('') },
  'golden-bells': {
    layer: 'body', draw: (A) => {
      const { bx, by, rx, ry } = A;
      const x0 = bx - rx * 0.82, y0 = by - ry * 0.4, cx = bx - rx * 0.35, cy = by + ry * 0.35, x1 = bx + rx * 0.12, y1 = by - ry * 0.5;
      let s = `<path d="M${P(x0, y0)}Q${P(cx, cy)} ${P(x1, y1)}" fill="none" stroke="${COL.pink}" stroke-width="5" stroke-linecap="round"/>`;
      for (const t of [0.22, 0.5, 0.78]) {
        const u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
        const b = 11 * Math.max(0.8, A.kb);
        s += `<path d="M${P(x - b, y + b * 1.4)}Q${P(x - b, y)} ${P(x, y)}Q${P(x + b, y)} ${P(x + b, y + b * 1.4)}Z" fill="${GOLD}" stroke="${INK}" stroke-width="2.2"/>` +
          `<circle cx="${r1(x)}" cy="${r1(y + b * 1.5)}" r="${r1(b * 0.3)}" fill="${GOLD_DEEP}" stroke="${INK}" stroke-width="1.5"/>`;
      }
      return s;
    },
  },
  'ribbon-braid': {
    layer: 'tail', draw: (A) => {
      const c = A.tailC;
      const d = `M${P(...c[0])}C${P(...c[1])} ${P(...c[2])} ${P(...c[3])}`;
      return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="9" stroke-dasharray="12 12" stroke-linecap="round"/>` +
        `<path d="${d}" fill="none" stroke="${COL.pink}" stroke-width="5" stroke-dasharray="12 12" stroke-linecap="round"/>` +
        bow(A.tailBase[0] - 2, A.tailBase[1] - 2, 13 * Math.max(0.8, A.kb), COL.pink, '#FF6FB5');
    },
  },
  'sun-pendant': {
    layer: 'body', draw: (A) => {
      const { hx, hy, hr } = A;
      const sx = hx - hr * 0.62, sy = hy + hr * 1.36, r = hr * 0.22;
      let rays = '';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        rays += `M${P(sx + Math.cos(a) * r * 1.2, sy + Math.sin(a) * r * 1.2)}L${P(sx + Math.cos(a) * r * 1.7, sy + Math.sin(a) * r * 1.7)}`;
      }
      return chainArc(hx - hr * 0.85, hy + hr * 0.55, hx - hr * 0.75, hy + hr * 1.3, sx, sy - r) +
        chainArc(hx - hr * 0.2, hy + hr * 0.7, hx - hr * 0.35, hy + hr * 1.2, sx, sy - r) +
        `<path d="${rays}" fill="none" stroke="${GOLD_DEEP}" stroke-width="3.5" stroke-linecap="round"/>` +
        `<circle cx="${r1(sx)}" cy="${r1(sy)}" r="${r1(r)}" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>` +
        `<circle cx="${r1(sx - r * 0.35)}" cy="${r1(sy - r * 0.35)}" r="${r1(r * 0.25)}" fill="#fff"/>`;
    },
  },
  'diamond-tiara': {
    layer: 'head', draw: (A) => {
      const { hx, hy, hr } = A; const y = hy - hr * 0.66, w = hr * 0.62;
      const d = `M${P(hx - w, y + hr * 0.08)}Q${P(hx, y - hr * 0.12)} ${P(hx + w, y + hr * 0.08)}L${P(hx + w * 0.75, y - hr * 0.12)}L${P(hx + w * 0.4, y - hr * 0.05)}L${P(hx + w * 0.05, y - hr * 0.42)}L${P(hx - w * 0.35, y - hr * 0.05)}L${P(hx - w * 0.72, y - hr * 0.12)}Z`;
      return `<path d="${d}" fill="#E4F4FF" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
        gem(hx + w * 0.05, y - hr * 0.2, hr * 0.12, '#8CCBFF') + gem(hx - w * 0.5, y - hr * 0.02, hr * 0.06, COL.pink) + gem(hx + w * 0.55, y - hr * 0.02, hr * 0.06, COL.pink) +
        twinkle(hx + w * 0.95, y - hr * 0.45, hr * 0.1, '#fff', 'sparkle', 0.3);
    },
  },
};

// ---------- Elen's accessories ----------

const MERMAID_ART = {
  'pearl-necklace': {
    layer: 'body', draw: (A) => {
      const { cx, ny, sw, th } = A;
      return beadsOnArc(cx - sw * 0.55, ny + 2, cx, ny + th * 0.26, cx + sw * 0.55, ny + 2, 7, 6.5 + A.k * 2, ['pearl']);
    },
  },
  'shell-crown': {
    layer: 'head', grow: [1.6, (A) => [A.crownBase[0], A.crownBase[1] + A.hr * 0.15]], draw: (A, worn) => {
      if (worn.includes('sea-queen-tiara')) return '';
      const [x, y] = A.crownBase; const s = A.hr * 0.22;
      return shell(x - s * 1.25, y + s * 0.7, s * 0.85, '#FFD3C4', '#F58F96', -24) + shell(x + s * 1.25, y + s * 0.7, s * 0.85, '#FFD3C4', '#F58F96', 24) +
        shell(x, y + s * 0.35, s * 1.1, '#FFC7E3', '#F07FB4') + pearl(x, y + s * 0.3, s * 0.22);
    },
  },
  'glitter-tail': {
    layer: 'tail', draw: (A) => {
      let s = '';
      [0.15, 0.32, 0.5, 0.68, 0.82].forEach((t, i) => {
        const p = bez(A.tailC, t);
        const o = (i % 2 ? 1 : -1) * A.tw2 * 0.18 * (1 - t * 0.6);
        s += `<circle cx="${r1(p[0] + o)}" cy="${r1(p[1] + 4)}" r="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="${r1(p[0] - o * 0.6)}" cy="${r1(p[1] - 6)}" r="4" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`;
      });
      const p = bez(A.tailC, 0.42);
      return s + twinkle(p[0] + A.tw2 * 0.05, p[1] + 2, 18, '#fff', 'sparkle', 0.6);
    },
  },
  'starfish-clip': {
    layer: 'head', grow: [1.8, (A) => [A.hairR[0] + A.hr * 0.05, A.hairR[1] + A.hr * 0.05]], draw: (A) => {
      const [x, y] = A.hairR; const R = A.hr * 0.2;
      return `<path d="${smooth(starPts(x + A.hr * 0.05, y + A.hr * 0.05, R, R * 0.52))}" fill="${COL.orange}" stroke="${INK}" stroke-width="2.5"/>` +
        `<circle cx="${r1(x + A.hr * 0.05)}" cy="${r1(y + A.hr * 0.05)}" r="2.2" fill="#fff"/><circle cx="${r1(x + A.hr * 0.05)}" cy="${r1(y + A.hr * 0.05 - R * 0.5)}" r="1.8" fill="#fff"/><circle cx="${r1(x + A.hr * 0.05 + R * 0.45)}" cy="${r1(y + A.hr * 0.05 - R * 0.1)}" r="1.8" fill="#fff"/>`;
    },
  },
  'coral-bracelet': {
    layer: 'limbs', grow: [1.8, (A) => A.wristL], draw: (A) => {
      const [x, y] = A.wristL;
      return beadsOnArc(x - 10, y - 3, x, y + 7, x + 10, y - 3, 5, 3.8, [COL.coral, '#FF7A8A', COL.coral, '#FF7A8A', COL.coral]);
    },
  },
  'seaweed-ribbon': {
    layer: 'tail', grow: [1.5, (A) => bez(A.tailC, 0.86)], draw: (A) => {
      const p = bez(A.tailC, 0.86); const s = 12 * Math.max(0.85, A.kb);
      return `<path d="M${P(p[0] - 4, p[1] + 6)}q-6 10 0 16t-2 12M${P(p[0] + 4, p[1] + 6)}q8 8 2 14t4 12" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>` +
        `<path d="M${P(p[0] - 4, p[1] + 6)}q-6 10 0 16t-2 12M${P(p[0] + 4, p[1] + 6)}q8 8 2 14t4 12" fill="none" stroke="#6FCF97" stroke-width="4.5" stroke-linecap="round"/>` +
        bow(p[0], p[1], s, '#6FCF97', '#4FB57D');
    },
  },
  'bubble-wand': {
    layer: 'front', grow: [1.35, (A) => A.handR], draw: (A) => {
      const [x, y] = A.handR; const k = Math.max(0.8, A.kb);
      const tx = x + 26 * k, ty = y - 58 * k;
      return `<path d="M${P(x - 2, y + 6)}L${P(tx, ty + 12 * k)}" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/>` +
        `<path d="M${P(x - 2, y + 6)}L${P(tx, ty + 12 * k)}" stroke="${COL.pink}" stroke-width="3.5" stroke-linecap="round" fill="none"/>` +
        `<circle cx="${r1(x)}" cy="${r1(y)}" r="9" fill="#FFE1CF" stroke="${INK}" stroke-width="3"/>` +
        `<circle cx="${r1(tx)}" cy="${r1(ty)}" r="${r1(12 * k)}" fill="none" stroke="${INK}" stroke-width="8"/>` +
        `<circle cx="${r1(tx)}" cy="${r1(ty)}" r="${r1(12 * k)}" fill="none" stroke="${COL.lavender}" stroke-width="4.5"/>` +
        bubble(tx + 26 * k, ty - 18 * k, 10 * k) + bubble(tx + 10 * k, ty - 40 * k, 7 * k) + bubble(tx + 34 * k, ty - 44 * k, 5 * k);
    },
  },
  'sea-flower': { layer: 'head', grow: [1.6, (A) => [A.hairL[0] - A.hr * 0.05, A.hairL[1] + A.hr * 0.08]], draw: (A) => flower(A.hairL[0] - A.hr * 0.05, A.hairL[1] + A.hr * 0.08, A.hr * 0.26, COL.coral, GOLD) },
  'rainbow-scales': { layer: 'tail', palette: true, draw: () => '' },
  'shell-top': {
    layer: 'body', grow: [1.3, (A) => [A.cx, A.ny + A.th * 0.42]], draw: (A) => {
      const { cx, ny, th, sw } = A; const y = ny + th * 0.42, s = sw * 0.5;
      return `<path d="M${P(cx - sw * 0.95, ny + th * 0.2)}Q${P(cx, ny + th * 0.36)} ${P(cx + sw * 0.95, ny + th * 0.2)}" fill="none" stroke="${COL.pink}" stroke-width="3"/>` +
        shell(cx - s * 0.95, y, s, '#FFC7E3', '#F07FB4', 180) + shell(cx + s * 0.95, y, s, '#FFC7E3', '#F07FB4', 180);
    },
  },
  'pearl-earrings': {
    layer: 'head', draw: (A) => {
      const r = 7 + A.k * 2.5;
      return pearl(A.earL[0] - 2, A.earL[1] + A.hr * 0.2, r) + pearl(A.earR[0] + 2, A.earR[1] + A.hr * 0.2, r);
    },
  },
  'dolphin-friend': {
    layer: 'front', draw: (A) => {
      const s = 34 * Math.max(0.85, A.kb);
      return `<g class="tail-wave" style="transform-origin:50% 50%;animation-duration:3.5s">${dolphin(A.cx - A.sw - s * 1.9, A.wy + s * 1.4, s)}</g>`;
    },
  },
  'sparkle-fin': {
    layer: 'tail', draw: (A) => {
      const [x, y] = A.finBase; const L = A.tw2 * 1.25;
      return `<path d="${starPath(x + L * 0.9, y - L * 0.05, 13)}" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>` +
        `<path d="${starPath(x + L * 0.05, y - L * 0.85, 11)}" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>` +
        twinkle(x + L * 1.25, y - L * 0.55, 18, '#fff', 'sparkle', 0.2) + twinkle(x + L * 0.5, y - L * 0.65, 13, GOLD, 'sparkle', 1);
    },
  },
  'moonstone-pendant': {
    layer: 'body', draw: (A) => {
      const { cx, ny, th, sw } = A; const py = ny + th * 0.4, r = 10 + A.k * 3;
      return chainArc(cx - sw * 0.7, ny + 3, cx - sw * 0.2, py - r, cx, py - r * 1.2, 2.2) + chainArc(cx + sw * 0.7, ny + 3, cx + sw * 0.2, py - r, cx, py - r * 1.2, 2.2) +
        `<path d="M${P(cx, py - r * 1.4)}Q${P(cx + r, py)} ${P(cx, py + r * 1.1)}Q${P(cx - r, py)} ${P(cx, py - r * 1.4)}Z" fill="#D7E8FF" stroke="${INK}" stroke-width="2.2"/>` +
        `<path d="M${P(cx - r * 0.3, py - r * 0.4)}L${P(cx - r * 0.2, py + r * 0.2)}" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>`;
    },
  },
  'sea-queen-tiara': {
    layer: 'head', draw: (A) => {
      const [x, yb] = A.crownBase; const w = A.hr * 0.72, h = A.hr * 0.55, y = yb + A.hr * 0.12;
      const d = `M${P(x - w, y)}Q${P(x, y - h * 0.25)} ${P(x + w, y)}L${P(x + w * 0.8, y - h * 0.45)}Q${P(x + w * 0.55, y - h * 0.25)} ${P(x + w * 0.42, y - h * 0.6)}Q${P(x + w * 0.2, y - h * 0.5)} ${P(x, y - h * 1.05)}Q${P(x - w * 0.2, y - h * 0.5)} ${P(x - w * 0.42, y - h * 0.6)}Q${P(x - w * 0.55, y - h * 0.25)} ${P(x - w * 0.8, y - h * 0.45)}Z`;
      return `<path d="${d}" fill="${GOLD}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
        pearl(x - w * 0.8, y - h * 0.55, 4 + A.k) + pearl(x + w * 0.8, y - h * 0.55, 4 + A.k) + pearl(x - w * 0.42, y - h * 0.72, 4 + A.k) + pearl(x + w * 0.42, y - h * 0.72, 4 + A.k) +
        shell(x, y - h * 0.18, h * 0.42, '#FFC7E3', '#F07FB4') + gem(x, y - h * 0.78, h * 0.13, '#7FE3C4') +
        twinkle(x + w * 1.05, y - h * 0.9, A.hr * 0.1, '#fff', 'sparkle', 0.5);
    },
  },
};

function starPts(cx, cy, R, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = ((-90 + i * 36) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * (i % 2 ? r : R), cy + Math.sin(a) * (i % 2 ? r : R)]);
  }
  return pts;
}

function bubble(x, y, r) {
  return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#E8FBFF" stroke="${INK}" stroke-width="2.2"/>` +
    `<path d="M${P(x - r * 0.5, y - r * 0.1)}Q${P(x - r * 0.45, y - r * 0.5)} ${P(x - r * 0.05, y - r * 0.55)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`;
}

export const ACCESSORY_ART = { unicorn: UNICORN_ART, mermaid: MERMAID_ART };

export function accessoryLayer(kind, worn, A, layer) {
  const art = ACCESSORY_ART[kind];
  let s = '';
  for (const id of worn) {
    const a = art[id];
    if (!a || a.layer !== layer) continue;
    const drawn = a.draw(A, worn);
    if (a.grow && drawn) {
      // Small accessories are drawn bigger around the point they sit on, so a child sees them.
      const [k, at] = a.grow; const [x, y] = at(A);
      s += `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k}) translate(${r1(-x)} ${r1(-y)})">${drawn}</g>`;
    } else s += drawn;
  }
  return s;
}

// A worn crown-like accessory replaces the stage-5 crown.
export function hasOwnCrown(kind, worn) {
  return kind === 'unicorn' ? worn.includes('diamond-tiara') : worn.includes('shell-crown') || worn.includes('sea-queen-tiara');
}

export function unicornPalette(worn) {
  return {
    mane: worn.includes('rainbow-mane') ? RAINBOW : [COL.pink, COL.lavender, COL.mint],
    tail: worn.includes('rainbow-tail') ? RAINBOW : [COL.lavender, COL.pink, COL.mint],
  };
}

export function mermaidPalette(worn) {
  return {
    hair: '#FF9AAE', tail: '#3FC1C9', fin: COL.lavender,
    scales: worn.includes('rainbow-scales') ? RAINBOW : ['#9BEFD6', '#C9F7EA'],
    scaleW: worn.includes('rainbow-scales') ? 0.5 : 0.28,
  };
}
