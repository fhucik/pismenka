// Wardrobe: the active friend, big, and the accessories earned so far as stickers.
// Tapping a sticker puts it on the friend or takes it off (state.worn).
import { ICONS, twinkle, svg, COL } from '../art/ui.js';
import { toggleWorn, growthStage } from '../progress.js';
import {
  el, iconButton, sceneLayer, characterSVG, lifetime, leaveOnce, reducedMotion, activeCharacter,
  jarSVG, fillAccessorySticker,
} from './common.js';
import { tiltOf } from './album.js';

// Czech names, only for screen readers (the child never sees text).
const NAMES = {
  'pink-bow': 'Růžová mašle', 'star-forehead': 'Hvězdička na čele', 'rainbow-mane': 'Duhová hříva',
  'fairy-wings': 'Vílí křidélka', 'flower-wreath': 'Věneček', 'heart-necklace': 'Náhrdelník se srdíčkem',
  'glitter-hooves': 'Třpytivá kopýtka', 'moon-charm': 'Měsíček', 'butterfly-clip': 'Sponka s motýlkem',
  'sparkly-saddle': 'Třpytivé sedýlko', 'rainbow-tail': 'Duhový ocásek', 'cloud-slippers': 'Obláčkové bačkůrky',
  'golden-bells': 'Zlaté zvonečky', 'ribbon-braid': 'Copánek se stužkou', 'sun-pendant': 'Přívěsek sluníčko',
  'diamond-tiara': 'Diamantová čelenka',
  'pearl-necklace': 'Perlový náhrdelník', 'shell-crown': 'Korunka z mušlí', 'glitter-tail': 'Třpytivý ocas',
  'starfish-clip': 'Sponka hvězdice', 'coral-bracelet': 'Korálový náramek', 'seaweed-ribbon': 'Stužka z řas',
  'bubble-wand': 'Bublifuk', 'sea-flower': 'Mořská kytička', 'rainbow-scales': 'Duhové šupinky',
  'shell-top': 'Mušličkový top', 'pearl-earrings': 'Perlové náušnice', 'dolphin-friend': 'Delfínek',
  'sparkle-fin': 'Třpytivá ploutev', 'moonstone-pendant': 'Přívěsek s měsíčním kamenem', 'sea-queen-tiara': 'Čelenka mořské královny',
};

const WORN_SPARKLE = svg('0 0 40 40', twinkle(20, 20, 17, COL.sun, 'sparkle'));

export function render(root, ctx) {
  const ch = activeCharacter(ctx.state);
  const life = lifetime(ctx.audio);
  const nav = leaveOnce(ctx, life);
  const screen = el('div', 'screen wardrobe');
  screen.appendChild(sceneLayer(ch));

  const bar = el('div', 'screen-bar');
  const back = iconButton(ICONS.back, 'Zpátky', 'bar-btn btn-back');
  back.addEventListener('click', () => nav.go('btn-back', 'home'));
  bar.appendChild(back);
  screen.appendChild(bar);

  const body = el('div', 'wardrobe-body');
  const friend = el('div', 'wardrobe-friend', characterSVG(ctx.state, ch, Math.max(1, growthStage(ctx.state, ch))));
  friend.setAttribute('role', 'img');
  friend.setAttribute('aria-label', ctx.state.names[ch]);
  body.appendChild(friend);
  const shelf = el('div', 'wardrobe-shelf');
  body.appendChild(shelf);
  screen.appendChild(body);
  root.appendChild(screen);

  const earned = ctx.state.accessories[ch] || [];
  if (!earned.length) {
    const empty = el('div', 'wardrobe-empty', jarSVG(0));
    empty.setAttribute('aria-hidden', 'true');
    shelf.appendChild(empty);
    return () => life.end();
  }

  function redrawFriend() {
    friend.innerHTML = characterSVG(ctx.state, ch, Math.max(1, growthStage(ctx.state, ch)));
    if (!reducedMotion()) friend.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' });
  }

  for (const id of earned) {
    const b = el('button', 'wardrobe-item');
    b.type = 'button';
    b.style.setProperty('--tilt', tiltOf(id) + 'deg');
    b.setAttribute('aria-label', NAMES[id] || id);
    const art = el('span', 'wardrobe-art');
    b.appendChild(art);
    b.appendChild(el('span', 'wardrobe-sparkle', WORN_SPARKLE));
    shelf.appendChild(b);
    fillAccessorySticker(art, ctx.state, ch, id); // in the document now, so it can be measured
    const sync = () => {
      const on = (ctx.state.worn[ch] || []).includes(id);
      b.classList.toggle('is-worn', on);
      b.setAttribute('aria-pressed', String(on));
      return on;
    };
    sync();
    b.addEventListener('click', () => {
      if (nav.leaving) return;
      ctx.setState((s) => toggleWorn(s, ch, id));
      ctx.audio.sfx(sync() ? 'sparkle' : 'pop');
      redrawFriend();
    });
  }
  return () => life.end();
}
