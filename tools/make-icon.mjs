// Run: jsc -m tools/make-icon.mjs > icons/icon-source.svg   (then see tools/make-icon.sh)
// Unicorn head (stage 3, pink bow) on a full-bleed pink background, framed on the head.
import { unicornSVG, unicornAnchors } from '../src/art/unicorn.js';

const A = unicornAnchors(3);
const inner = unicornSVG(3, ['pink-bow']).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const size = 230;
const cx = A.hx + 18;
const cy = A.hy - 28;
const x = cx - size / 2;
const y = cy - size / 2;
print(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="${x} ${y} ${size} ${size}">
<defs><radialGradient id="bg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#ffb3d9"/><stop offset="1" stop-color="#ff8fc7"/></radialGradient></defs>
<rect x="${x - 5}" y="${y - 5}" width="${size + 10}" height="${size + 10}" fill="url(#bg)"/>
${inner}
</svg>`);
