// Start: one big twinkling star. The first tap unlocks audio (iOS), then home.
import { ICONS } from '../art/ui.js';
import { el, iconButton, sceneLayer } from './common.js';

export function render(root, ctx) {
  const screen = el('div', 'screen start');
  screen.appendChild(sceneLayer(ctx.state.active === 'mermaid' ? 'mermaid' : 'unicorn'));
  const star = iconButton(ICONS.star, 'Začít', 'start-star');
  let done = false;
  star.addEventListener('click', () => {
    if (done) return;
    done = true;
    ctx.audio.unlock();
    ctx.music.start();
    ctx.audio.sfx('sparkle');
    ctx.go('home');
  });
  screen.appendChild(star);
  root.appendChild(screen);
  return () => {};
}
