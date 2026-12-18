// Album: a sticker book of all 31 letters. Learned ones wear a gold star, introduced ones are in
// full colour, the rest are grey with a little lock. The one screen that scrolls (vertically).
import { LETTERS, characterOf } from '../letters.js';
import { ICONS, INK, COL, svg, sticker, candyLetterSVG } from '../art/ui.js';
import { effectiveOrder } from '../progress.js';
import { el, iconButton, sceneLayer, lifetime, leaveOnce, reducedMotion, activeCharacter, LOOK } from './common.js';

// Sticker tilt in degrees, -3..3, the same every time for a letter.
export function tiltOf(id) {
  let h = 7;
  for (const ch of id) h = (h * 31 + ch.codePointAt(0)) % 9973;
  return ((h % 13) - 6) / 2;
}

// Everything the album needs to draw, in the order the letters are learned.
export function albumItems(state) {
  const order = effectiveOrder(state);
  return order.map((id) => {
    const l = state.letters[id] || {};
    return {
      id,
      glyph: LETTERS.find((x) => x.id === id).glyph,
      character: characterOf(id, order),
      status: l.learned ? 'learned' : l.introduced ? 'introduced' : 'locked',
      tilt: tiltOf(id),
    };
  });
}

const LOCKED_GREY = '#DCD6EA';
const LOCK = svg('-8 -8 76 84', sticker(
  `<path d="M18 30V22Q18 8 30 8Q42 8 42 22V30" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
  `<rect x="8" y="28" width="44" height="36" rx="10" fill="${COL.lavender}" stroke="${INK}" stroke-width="3.5"/>` +
  `<circle cx="30" cy="44" r="5" fill="${INK}"/><path d="M30 46V54" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  { outline: 5, shadow: 3 }));

export function render(root, ctx) {
  const life = lifetime(ctx.audio);
  const nav = leaveOnce(ctx, life);
  const screen = el('div', 'screen album');
  screen.appendChild(sceneLayer(activeCharacter(ctx.state)));

  const bar = el('div', 'screen-bar');
  const back = iconButton(ICONS.back, 'Zpátky', 'bar-btn btn-back');
  back.addEventListener('click', () => nav.go('btn-back', 'home'));
  bar.appendChild(back);
  screen.appendChild(bar);

  const scroller = el('div', 'album-scroll');
  const page = el('div', 'album-page');
  for (const item of albumItems(ctx.state)) {
    const color = item.status === 'locked' ? LOCKED_GREY : LOOK[item.character].color;
    const b = el('button', `album-item is-${item.status}` + (item.glyph.length > 1 ? ' is-wide' : ''), candyLetterSVG(item.glyph, color));
    b.type = 'button';
    b.style.setProperty('--tilt', item.tilt + 'deg');
    b.setAttribute('aria-label', 'Písmeno ' + item.glyph + (item.status === 'learned' ? ', umím' : item.status === 'locked' ? ', zamčené' : ''));
    if (item.status === 'learned') b.appendChild(el('span', 'album-badge album-star', ICONS.star));
    if (item.status === 'locked') b.appendChild(el('span', 'album-badge album-lock', LOCK));
    b.addEventListener('click', () => {
      if (nav.leaving) return;
      if (!reducedMotion()) {
        b.animate([
          { transform: `rotate(${item.tilt}deg) scale(1)` },
          { transform: `rotate(${-item.tilt}deg) scale(1.1)` },
          { transform: `rotate(${item.tilt}deg) scale(1)` },
        ], { duration: 360, easing: 'ease-out' });
      }
      if (item.status === 'locked') ctx.audio.sfx('pop');
      else life.say('word-' + item.id);
    });
    page.appendChild(b);
  }
  scroller.appendChild(page);
  screen.appendChild(scroller);
  root.appendChild(screen);
  return () => life.end();
}
