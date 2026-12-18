// End of round: stars drop into the jar, new accessory stickers, growth party, the mermaid's arrival.
import { ICONS, COL, RAINBOW } from '../art/ui.js';
import { mermaidSVG } from '../art/mermaid.js';
import { growPhrase } from '../outcome.js';
import { growthStage } from '../progress.js';
import { el, iconButton, sceneLayer, characterSVG, lifetime, jarElement, setJarCount, reducedMotion, fillAccessorySticker } from './common.js';

function confetti(n = 28) {
  const box = el('div', 'confetti');
  box.setAttribute('aria-hidden', 'true');
  const colors = RAINBOW.concat([COL.sun, '#fff']);
  for (let i = 0; i < n; i++) {
    const p = el('span');
    p.style.left = Math.round(Math.random() * 100) + '%';
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = (Math.random() * 0.8).toFixed(2) + 's';
    p.style.setProperty('--drift', Math.round(Math.random() * 120 - 60) + 'px');
    box.appendChild(p);
  }
  return box;
}

// params: { outcome, character, before }
export function render(root, ctx, params) {
  const { outcome, character, before } = params;
  const life = lifetime(ctx.audio);
  const screen = el('div', 'screen reward');
  const scene = sceneLayer(character);
  screen.appendChild(scene);
  const stage = el('div', 'reward-stage');
  screen.appendChild(stage);
  root.appendChild(screen);

  function show(node) {
    stage.replaceChildren(node);
  }

  async function starsPhase() {
    const box = el('div', 'reward-jar-row');
    const jar = jarElement(before.stars);
    jar.classList.add('jar-big');
    // The friend as it was before the round, so growth is not revealed early.
    box.appendChild(el('div', 'reward-friend', characterSVG(ctx.state, character, growthStage(before, character))));
    box.appendChild(jar);
    show(box);
    await life.wait(400);
    for (let i = 1; i <= outcome.stars && life.alive; i++) {
      if (!reducedMotion()) {
        const s = el('div', 'drop-star', ICONS.star);
        jar.appendChild(s);
        await life.wait(420);
        s.remove();
      }
      ctx.audio.sfx('pop');
      setJarCount(jar, before.stars + i);
      await life.wait(180);
    }
    await life.say('praise-' + (1 + Math.floor(Math.random() * 5)));
  }

  async function accessoryPhase({ id, character: ch }) {
    const sticker = el('div', 'gift-sticker');
    sticker.setAttribute('role', 'img');
    sticker.setAttribute('aria-label', 'Nový dárek');
    show(sticker);
    fillAccessorySticker(sticker, ctx.state, ch, id);
    ctx.audio.sfx('sparkle');
    await life.say('new-accessory');
    await life.wait(600);
  }

  async function growPhase({ character: ch, from, to }) {
    const box = el('div', 'grow-party');
    const small = el('div', 'grow-before', characterSVG(ctx.state, ch, from));
    box.appendChild(small);
    show(box);
    await life.wait(700);
    if (!life.alive) return;
    small.replaceWith(el('div', 'grow-character', characterSVG(ctx.state, ch, to)));
    box.prepend(confetti());
    ctx.audio.sfx('fanfare');
    await life.wait(700);
    await life.say(growPhrase(ctx.state, ch));
    await life.wait(800);
  }

  async function hatchPhase() {
    scene.replaceWith(sceneLayer('mermaid'));
    const box = el('div', 'hatch');
    box.appendChild(confetti(18));
    box.appendChild(el('div', 'hatch-pearl', mermaidSVG(0, [])));
    show(box);
    ctx.audio.sfx('sparkle');
    await life.wait(900);
    await life.say('hello-mermaid');
    await life.wait(600);
  }

  (async () => {
    try {
      await starsPhase();
      for (const a of outcome.accessories) { if (life.alive) await accessoryPhase(a); }
      for (const g of outcome.grew) { if (life.alive) await growPhase(g); }
      if (outcome.mermaidUnlocked && life.alive) await hatchPhase();
    } finally {
      if (life.alive) {
        const home = iconButton(ICONS.back, 'Domů', 'big-btn next-btn');
        home.addEventListener('click', () => ctx.go('home'), { once: true });
        screen.appendChild(home);
      }
    }
  })();

  return () => life.end();
}
