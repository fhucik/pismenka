// Meet a new letter: the candy letter fills the screen, its picture and the friend beside it.
import { LETTERS } from '../letters.js';
import { ICONS, candyLetterSVG } from '../art/ui.js';
import { el, iconButton, sceneLayer, characterSVG, lifetime, reducedMotion, LOOK } from './common.js';

// params: { letter: id, character, next: () => void }
export function render(root, ctx, params) {
  const letter = LETTERS.find((l) => l.id === params.letter);
  const ch = params.character;
  const life = lifetime(ctx.audio);
  const screen = el('div', 'screen intro');
  screen.appendChild(sceneLayer(ch));

  const stage = el('div', 'intro-stage');
  const big = el('button', 'intro-letter', candyLetterSVG(letter.glyph, LOOK[ch].color));
  big.type = 'button';
  big.setAttribute('aria-label', 'Písmeno ' + letter.glyph + ', přehrát');
  const side = el('div', 'intro-side');
  const pic = el('div', 'intro-emoji', letter.emoji);
  pic.setAttribute('aria-hidden', 'true');
  side.appendChild(pic);
  side.appendChild(el('div', 'intro-friend', characterSVG(ctx.state, ch)));
  stage.appendChild(big);
  stage.appendChild(side);
  screen.appendChild(stage);

  const next = iconButton(ICONS.back, 'Dál', 'big-btn next-btn');
  screen.appendChild(next);
  root.appendChild(screen);

  big.addEventListener('click', () => {
    if (!reducedMotion()) big.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08) rotate(-2deg)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' });
    life.say('word-' + letter.id);
  });
  let leaving = false;
  next.addEventListener('click', () => {
    if (leaving) return;
    leaving = true;
    params.next();
  });

  life.say('word-' + letter.id);
  return () => life.end();
}
