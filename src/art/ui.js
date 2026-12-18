// Shared drawing helpers and small UI art (bubbles, candy letter, icons).
// Pure string builders: no DOM, so the modules also load in jsc tests.

export const INK = '#4A3B6B';
export const COL = {
  pink: '#FF8FC7', pinkSoft: '#FFD3EA', lavender: '#B79CFF', lavSoft: '#E6DDFF',
  mint: '#7FE3C4', sun: '#FFD66B', sunDeep: '#F4B23E', sky: '#CFEFFF',
  sea1: '#7FD8E8', sea2: '#3FB6C9', sea3: '#1E7F99', coral: '#FF9E9E', sand: '#FFE6B3',
  white: '#FFFFFF', blue: '#8CCBFF', orange: '#FFB27A',
};
export const RAINBOW = ['#FF8FC7', '#FFB27A', '#FFD66B', '#7FE3C4', '#8CCBFF', '#B79CFF'];

export const r1 = (n) => Math.round(n * 10) / 10;
const pt = (p) => `${r1(p[0])} ${r1(p[1])}`;

export function svg(viewBox, inner, cls = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${inner}</svg>`;
}

// Silhouette copy of art: every paint attribute is dropped so the copy inherits one flat
// colour, and every explicit stroke width grows by the outline, so thick strokes stay covered.
function silhouette(art, outline) {
  return art
    .replace(/\s(?:fill|stroke|opacity|fill-opacity|stroke-opacity|stroke-dasharray)="[^"]*"/g, '')
    .replace(/\sstroke-width="([\d.]+)"/g, (_, w) => ` stroke-width="${r1(Number(w) + outline * 2)}"`);
}

// Die-cut sticker: a soft offset shadow, a thick white border, then the art itself.
// Built from duplicated shapes instead of SVG filters, which are slow on iPad.
export function sticker(art, { outline = 8, shadow = 6 } = {}) {
  const sil = silhouette(art, outline);
  const common = `stroke-width="${outline * 2}" stroke-linejoin="round" stroke-linecap="round"`;
  return `<g transform="translate(0 ${shadow})" fill="${INK}" stroke="${INK}" ${common} opacity=".16">${sil}</g>` +
    `<g fill="#fff" stroke="#fff" ${common}>${sil}</g>` +
    `<g stroke-linejoin="round" stroke-linecap="round">${art}</g>`;
}

// Smooth closed/open path through points (Catmull-Rom converted to cubic Béziers).
export function smooth(points, closed = true) {
  const n = points.length;
  const at = (i) => points[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${pt(points[0])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return closed ? d + 'Z' : d;
}

export function bez(c, t) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, e = 3 * u * t * t, f = t * t * t;
  return [a * c[0][0] + b * c[1][0] + e * c[2][0] + f * c[3][0], a * c[0][1] + b * c[1][1] + e * c[2][1] + f * c[3][1]];
}
function bezTangent(c, t) {
  const u = 1 - t;
  const dx = 3 * u * u * (c[1][0] - c[0][0]) + 6 * u * t * (c[2][0] - c[1][0]) + 3 * t * t * (c[3][0] - c[2][0]);
  const dy = 3 * u * u * (c[1][1] - c[0][1]) + 6 * u * t * (c[2][1] - c[1][1]) + 3 * t * t * (c[3][1] - c[2][1]);
  const l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
}

// Tapered lock along a cubic Bézier (hair, mane, tail, fins): width w0 at the root, w1 at the tip.
export function taperPath(c, w0, w1, n = 14) {
  const left = [], right = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = bez(c, t);
    const tg = bezTangent(c, t);
    const w = (w0 + (w1 - w0) * Math.pow(t, 0.85)) / 2;
    left.push([p[0] - tg[1] * w, p[1] + tg[0] * w]);
    right.push([p[0] + tg[1] * w, p[1] - tg[0] * w]);
  }
  return smooth(left.concat(right.reverse()), true);
}
export function lock(c, w0, w1, fill, extra = '') {
  return `<path d="${taperPath(c, w0, w1)}" fill="${fill}" stroke="${INK}" stroke-width="3"${extra}/>`;
}

export function starPath(cx, cy, R, r = R * 0.48, points = 5, rot = -90) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const a = ((rot + (i * 180) / points) * Math.PI) / 180;
    const rad = i % 2 ? r : R;
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  // Straight segments; the sticker group's round joins soften the tips.
  return 'M' + pts.map(pt).join('L') + 'Z';
}

export function heartPath(cx, cy, s) {
  return `M${r1(cx)} ${r1(cy + s * 0.9)}C${r1(cx - s * 1.3)} ${r1(cy + s * 0.1)} ${r1(cx - s * 0.9)} ${r1(cy - s * 0.95)} ${r1(cx)} ${r1(cy - s * 0.35)}` +
    `C${r1(cx + s * 0.9)} ${r1(cy - s * 0.95)} ${r1(cx + s * 1.3)} ${r1(cy + s * 0.1)} ${r1(cx)} ${r1(cy + s * 0.9)}Z`;
}

// Four-point twinkle. `cls` lets callers animate it (.sparkle).
export function twinkle(cx, cy, s, fill = COL.sun, cls = 'sparkle', delay = 0) {
  const d = `M${r1(cx)} ${r1(cy - s)}Q${r1(cx + s * 0.18)} ${r1(cy - s * 0.18)} ${r1(cx + s)} ${r1(cy)}Q${r1(cx + s * 0.18)} ${r1(cy + s * 0.18)} ${r1(cx)} ${r1(cy + s)}` +
    `Q${r1(cx - s * 0.18)} ${r1(cy + s * 0.18)} ${r1(cx - s)} ${r1(cy)}Q${r1(cx - s * 0.18)} ${r1(cy - s * 0.18)} ${r1(cx)} ${r1(cy - s)}Z`;
  const style = delay ? ` style="animation-delay:${delay}s"` : '';
  return `<path${cls ? ` class="${cls}"` : ''}${style} d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
}

// Big friendly eye: plum oval, soft violet lower iris, two highlights. Blinks via .blink.
export function eye(x, y, r, { lashes = 0, look = 0 } = {}) {
  const ry = r * 1.22;
  let s = `<g class="blink">`;
  s += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(ry)}" fill="${INK}"/>`;
  s += `<ellipse cx="${r1(x + look)}" cy="${r1(y + ry * 0.45)}" rx="${r1(r * 0.62)}" ry="${r1(ry * 0.38)}" fill="#8E6BD8"/>`;
  s += `<circle cx="${r1(x + r * 0.32 + look)}" cy="${r1(y - ry * 0.36)}" r="${r1(r * 0.42)}" fill="#fff"/>`;
  s += `<circle cx="${r1(x - r * 0.36 + look)}" cy="${r1(y + ry * 0.36)}" r="${r1(r * 0.17)}" fill="#fff"/>`;
  if (lashes) {
    // Two little lashes on the outer side (lashes = -1 left eye, 1 right eye).
    const sx = lashes;
    const ox = x + sx * r * 0.78, oy = y - ry * 0.62;
    s += `<path d="M${r1(ox)} ${r1(oy)}l${r1(sx * r * 0.45)} ${r1(-r * 0.32)}M${r1(ox - sx * r * 0.22)} ${r1(oy - ry * 0.2)}l${r1(sx * r * 0.3)} ${r1(-r * 0.45)}" fill="none" stroke="${INK}" stroke-width="${r1(Math.max(2.5, r * 0.2))}" stroke-linecap="round"/>`;
  }
  return s + '</g>';
}

// ---------- Letter bubbles (shape only, the letter is overlaid in HTML) ----------

export function bubbleSVG(kind) {
  if (kind === 'shell') {
    // Scallop shell: fan of rounded ribs, calm centre for the letter.
    const cx = 120, base = 206;
    const ribs = 7;
    const outer = [];
    for (let i = 0; i <= ribs * 2; i++) {
      const a = Math.PI * (1.02 + (i / (ribs * 2)) * 0.96);
      const rad = i % 2 ? 100 : 108;
      outer.push([cx + Math.cos(a) * rad * 1.02, base - 22 + Math.sin(a) * rad * 0.98]);
    }
    let art = `<path d="${smooth([[cx - 26, base + 4], ...outer.slice(1, -1), [cx + 26, base + 4], [cx, base + 12]], true)}" fill="#FFC7C2" stroke="${INK}" stroke-width="3.5"/>`;
    art += `<path d="M${cx - 30} ${base - 2}L${cx - 44} ${base + 16}Q${cx} ${base + 26} ${cx + 44} ${base + 16}L${cx + 30} ${base - 2}Z" fill="#FFB0AA" stroke="${INK}" stroke-width="3.5"/>`;
    for (let i = 1; i < ribs; i++) {
      const a = Math.PI * (1.02 + (i / ribs) * 0.96);
      const x1 = cx + Math.cos(a) * 92, y1 = base - 22 + Math.sin(a) * 90;
      const x0 = cx + Math.cos(a) * 70, y0 = base - 22 + Math.sin(a) * 68;
      art += `<path d="M${r1(x0)} ${r1(y0)}L${r1(x1)} ${r1(y1)}" fill="none" stroke="#F58F96" stroke-width="5" stroke-linecap="round"/>`;
    }
    art += `<ellipse cx="${cx}" cy="${base - 44}" rx="66" ry="54" fill="#FFE1DC"/>`;
    art += `<path d="M78 132Q84 112 100 104" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>`;
    return svg('0 0 240 240', sticker(art, { outline: 9, shadow: 7 }));
  }
  const cloud = [[40, 170], [22, 140], [34, 104], [62, 86], [76, 54], [112, 38], [146, 50], [166, 74], [198, 76], [220, 104], [222, 140], [204, 168], [170, 180], [120, 184], [76, 182]];
  let art = `<path d="${smooth(cloud)}" fill="#fff" stroke="${INK}" stroke-width="3.5"/>`;
  art += `<path d="M44 160Q78 176 120 174Q170 174 200 158Q186 176 150 180Q100 184 60 176Z" fill="${COL.lavSoft}"/>`;
  art += `<path d="M58 98Q70 80 92 78" fill="none" stroke="${COL.pinkSoft}" stroke-width="7" stroke-linecap="round"/>`;
  return svg('0 0 240 220', sticker(art, { outline: 9, shadow: 7 }));
}

// ---------- Candy letter: the one memorable thing ----------

let candyId = 0;
const CANDY_FONT = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
const boxCache = new Map();

// Extent of the candy letter (glyph plus its sticker outline and shadow) in candyLetterSVG's own units,
// measured with the same font stack, weight and size as the SVG text. Falls back to the full canvas.
export function glyphBox(glyph) {
  if (boxCache.has(glyph)) return boxCache.get(glyph);
  const wide = glyph.length > 1;
  const W = wide ? 340 : 230, H = 262, cx = W / 2, by = 214;
  let box = { x: 0, y: 0, w: W, h: H };
  try {
    const c = (globalThis.document ? document.createElement('canvas') : new OffscreenCanvas(1, 1)).getContext('2d');
    c.font = `900 172px ${CANDY_FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    const m = c.measureText(glyph);
    const l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight, a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent;
    if (l + r > 20 && a + d > 20) {
      const ink = 17, padX = 8, padT = 8, padB = 14; // 17 = half of the 34px outline; the shadow drops 7 more
      const x = cx - l - ink - padX, y = by - a - ink - padT;
      box = { x, y, w: l + r + 2 * (ink + padX), h: a + d + 2 * ink + padT + padB + 7 };
    }
  } catch (err) { /* keep the full canvas */ }
  boxCache.set(glyph, box);
  return box;
}

// opts.crop: viewBox tight around the letter (no sparkles), for the puzzle.
export function candyLetterSVG(glyph, color = COL.pink, opts = {}) {
  const id = `cl${++candyId}`;
  const wide = glyph.length > 1;
  const W = wide ? 340 : 230, H = 262;
  const cx = W / 2, by = 214;
  const font = `font-family="${CANDY_FONT}" font-weight="900" font-size="172" text-anchor="middle"`;
  const t = (attrs) => `<text x="${cx}" y="${by}" ${font} ${attrs}>${glyph}</text>`;
  let s = `<defs><clipPath id="${id}">${t('')}</clipPath></defs>`;
  s += `<g transform="translate(0 7)" opacity=".16">${t(`fill="${INK}" stroke="${INK}" stroke-width="34" stroke-linejoin="round"`)}</g>`;
  s += t(`fill="${INK}" stroke="${INK}" stroke-width="34" stroke-linejoin="round"`);
  s += t(`fill="#fff" stroke="#fff" stroke-width="27" stroke-linejoin="round"`);
  s += t(`fill="${color}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"`);
  // Glossy highlight: one translucent white crescent across the upper glyph.
  s += `<g clip-path="url(#${id})"><path d="M${cx - 150} ${by - 80}Q${cx} ${by - 165} ${cx + 150} ${by - 92}L${cx + 150} ${by - 150}L${cx - 150} ${by - 150}Z" fill="#fff" opacity=".42"/></g>`;
  if (opts.crop) {
    const b = glyphBox(glyph);
    return svg(`${b.x.toFixed(1)} ${b.y.toFixed(1)} ${b.w.toFixed(1)} ${b.h.toFixed(1)}`, s);
  }
  s += twinkle(W - 24, 70, 18, COL.sun, 'sparkle');
  s += twinkle(22, 146, 12, '#fff', 'sparkle', 0.7);
  s += twinkle(W - 26, 226, 10, COL.mint, 'sparkle', 1.3);
  return svg(`0 0 ${W} ${H}`, s);
}

// ---------- Icons: round sticker buttons, no text ----------

function iconDisc(fill, glyph) {
  const art = `<circle cx="60" cy="60" r="50" fill="${fill}" stroke="${INK}" stroke-width="3.5"/>` +
    `<path d="M28 44Q36 24 58 18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>` + glyph;
  return svg('-8 -8 136 140', sticker(art, { outline: 7, shadow: 5 }));
}
const glyphStroke = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;

export const ICONS = {
  erase: iconDisc(COL.sun,
    `<path d="M34 78L72 34Q76 30 82 34L90 42Q94 48 90 52L58 88H42Z" fill="${COL.pinkSoft}" ${glyphStroke}/>` +
    `<path d="M52 56L74 80L58 88H42L34 78Z" fill="${COL.pink}" ${glyphStroke}/>` +
    `<path d="M62 92H92" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`),
  play: iconDisc(COL.pink, `<path d="M48 36Q46 32 50 33L84 56Q88 60 84 63L50 86Q46 88 46 83Z" fill="#fff" ${glyphStroke}/>`),
  album: iconDisc(COL.sun,
    `<path d="M30 38Q30 32 36 32L58 34Q60 35 60 38L60 88Q46 82 30 86Z" fill="#fff" ${glyphStroke}/>` +
    `<path d="M90 38Q90 32 84 32L62 34Q60 35 60 38L60 88Q74 82 90 86Z" fill="#fff" ${glyphStroke}/>` +
    `<path d="${starPath(75, 58, 11)}" fill="${COL.pink}" ${glyphStroke} stroke-width="2.5"/>` +
    `<path d="M37 48H52M37 58H50M37 68H52" fill="none" stroke="${COL.lavender}" stroke-width="4" stroke-linecap="round"/>`),
  wardrobe: iconDisc(COL.lavender,
    `<path d="M60 30Q66 30 66 24Q66 18 60 18" fill="none" ${glyphStroke} stroke-width="4"/>` +
    `<path d="M50 34Q60 40 70 34L74 52L92 92Q60 102 28 92L46 52Z" fill="${COL.pinkSoft}" ${glyphStroke}/>` +
    `<path d="M46 52Q60 60 74 52" fill="none" ${glyphStroke}/>` +
    `<circle cx="52" cy="74" r="4" fill="${COL.pink}"/><circle cx="68" cy="80" r="4" fill="${COL.mint}"/><circle cx="60" cy="66" r="3.5" fill="${COL.sun}"/>`),
  back: iconDisc(COL.mint, `<path d="M70 32L40 60L70 88" fill="none" stroke="${INK}" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M70 32L40 60L70 88" fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>`),
  star: svg('-10 -10 140 140', sticker(`<path d="${starPath(60, 64, 56, 27)}" fill="${COL.sun}" stroke="${INK}" stroke-width="3.5"/>` +
    `<path d="M40 52L52 50" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`, { outline: 7, shadow: 5 })),
  speaker: iconDisc(COL.sky,
    `<path d="M30 50H44L62 34Q66 32 66 37V83Q66 88 62 86L44 70H30Q26 70 26 66V54Q26 50 30 50Z" fill="#fff" ${glyphStroke}/>` +
    `<path d="M76 48Q84 60 76 72M84 40Q98 60 84 80" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`),
};
