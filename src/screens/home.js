// Home: the friend in its scene, the star jar, and three sticker buttons (play, album, wardrobe).
// After the mermaid hatches, two little heads switch between Dominik's meadow and Elen's reef.
// The top-left corner has no visible element: holding it for 3 s opens the parents' corner.
import { ICONS } from '../art/ui.js';
import { unicornAnchors } from '../art/unicorn.js';
import { mermaidAnchors, closedShellSVG } from '../art/mermaid.js';
import { growthStage, mermaidUnlocked } from '../progress.js';
import { el, iconButton, sceneLayer, characterSVG, lifetime, jarElement, leaveOnce, reducedMotion, activeCharacter } from './common.js';

// The friend's head as a small round sticker: the character art cropped around its head.
function headSVG(state, ch) {
  const stage = growthStage(state, ch);
  const art = characterSVG(state, ch, stage);
  if (stage === 0) return art;
  const A = ch === 'mermaid' ? mermaidAnchors(stage) : unicornAnchors(stage);
  const side = A.hr * 3.3;
  const x = A.hx - side / 2;
  const y = A.hy - side * 0.56;
  return art.replace('viewBox="0 0 400 400"', `viewBox="${x.toFixed(1)} ${y.toFixed(1)} ${side.toFixed(1)} ${side.toFixed(1)}"`);
}

export function render(root, ctx) {
  const state = ctx.state;
  const ch = activeCharacter(state);
  const life = lifetime(ctx.audio);
  const nav = leaveOnce(ctx, life);

  const screen = el('div', 'screen home home-' + ch);
  screen.appendChild(sceneLayer(ch));

  const jar = jarElement(state.stars);
  jar.classList.add('home-jar');
  screen.appendChild(jar);

  if (mermaidUnlocked(state)) {
    const switcher = el('div', 'switcher');
    for (const who of ['unicorn', 'mermaid']) {
      const head = el('button', 'switch-head switch-' + who + (who === ch ? ' is-active' : ''), headSVG(state, who));
      head.type = 'button';
      head.setAttribute('aria-label', who === 'mermaid' ? 'Mořská panna ' + state.names.mermaid : 'Jednorožec ' + state.names.unicorn);
      head.setAttribute('aria-pressed', String(who === ch));
      head.addEventListener('click', () => {
        if (nav.leaving) return;
        ctx.audio.sfx('pop');
        if (who === ch) return;
        ctx.setState((s) => Object.assign({}, s, { active: who }));
        nav.go(null, 'home');
      });
      switcher.appendChild(head);
    }
    screen.appendChild(switcher);
  }

  const friend = el('button', 'home-character', characterSVG(state, ch));
  friend.type = 'button';
  friend.setAttribute('aria-label', state.names[ch]);
  friend.addEventListener('click', () => {
    if (nav.leaving) return;
    ctx.audio.sfx('sparkle');
    if (!reducedMotion()) {
      friend.animate([
        { transform: 'translate(-50%, 0) scale(1)' },
        { transform: 'translate(-50%, -7%) scale(1.04, .97)', offset: 0.35 },
        { transform: 'translate(-50%, 0) scale(1.05, .95)', offset: 0.7 },
        { transform: 'translate(-50%, 0) scale(1)' },
      ], { duration: 520, easing: 'ease-out' });
    }
  });
  screen.appendChild(friend);

  // Before Elen appears: a closed shell on the meadow; tapping it wiggles it and whispers who is inside.
  if (ch === 'unicorn' && !mermaidUnlocked(state)) {
    const shell = el('button', 'home-shell', closedShellSVG());
    shell.type = 'button';
    shell.setAttribute('aria-label', 'Zavřená mušle, někdo v ní spinká');
    shell.addEventListener('click', () => {
      if (nav.leaving) return;
      ctx.audio.sfx('pop');
      life.say('shell-sleep');
      if (!reducedMotion()) {
        shell.animate([
          { transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(7deg)' },
          { transform: 'rotate(-5deg)' }, { transform: 'rotate(0)' },
        ], { duration: 600, easing: 'ease-in-out' });
      }
    });
    screen.appendChild(shell);
  }

  const buttons = el('div', 'home-buttons');
  const items = [
    [ICONS.play, 'Hrát', 'btn-play', 'game'],
    [ICONS.album, 'Písmenka', 'btn-album', 'album'],
    [ICONS.wardrobe, 'Šatník', 'btn-wardrobe', 'wardrobe'],
  ];
  for (const [icon, label, phrase, target] of items) {
    const b = iconButton(icon, label, 'home-btn ' + phrase);
    b.addEventListener('click', () => nav.go(phrase, target));
    buttons.appendChild(b);
  }
  screen.appendChild(buttons);

  // Parents' corner: a hidden 100x100 area in the top-left; a 3 s hold opens it.
  const corner = el('div', 'parent-corner');
  let hold = null;
  const cancelHold = () => { if (hold !== null) { clearTimeout(hold); hold = null; } };
  corner.addEventListener('pointerdown', () => {
    cancelHold();
    hold = setTimeout(() => { hold = null; nav.go(null, 'parent'); }, 3000);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) corner.addEventListener(type, cancelHold);
  screen.appendChild(corner);

  root.appendChild(screen);
  return () => { cancelHold(); life.end(); };
}
