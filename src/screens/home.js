// Placeholder home (Task 7 replaces it): scene, current friend and one big play button.
import { ICONS } from '../art/ui.js';
import { el, iconButton, sceneLayer, characterSVG } from './common.js';

export function render(root, ctx) {
  const ch = ctx.state.active === 'mermaid' ? 'mermaid' : 'unicorn';
  const screen = el('div', 'screen home');
  screen.appendChild(sceneLayer(ch));
  screen.appendChild(el('div', 'home-character', characterSVG(ctx.state, ch)));
  const play = iconButton(ICONS.play, 'Hrát', 'big-btn home-play');
  play.addEventListener('click', () => ctx.go('game'), { once: true });
  screen.appendChild(play);
  root.appendChild(screen);
  return () => {};
}
