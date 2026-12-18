// Small DOM helpers shared by the screens.
import { INK, COL } from '../art/ui.js';
import { unicornSVG } from '../art/unicorn.js';
import { mermaidSVG } from '../art/mermaid.js';
import { sceneSVG } from '../art/scenes.js';
import { growthStage } from '../progress.js';

export function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

// Round sticker button with an SVG icon. Icon-only, so it always gets a Czech aria-label.
export function iconButton(svg, label, cls = '') {
  const b = el('button', 'icon-btn ' + cls, svg);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  return b;
}

export function reducedMotion() {
  return !!(globalThis.matchMedia && globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

// Timers and spoken sequences that die with the screen.
export function lifetime(audio) {
  let alive = true;
  let token = 0;
  const timers = new Set();
  return {
    get alive() { return alive; },
    wait(ms) {
      return new Promise((resolve) => {
        const t = setTimeout(() => { timers.delete(t); resolve(); }, ms);
        timers.add(t);
      });
    },
    // Plays ids one after another; a newer say() or the end of the screen cuts it short.
    // Resolves true when every clip played to its end.
    async say(...ids) {
      const my = ++token;
      for (const id of ids) {
        if (!alive || my !== token) return false;
        await audio.play(id);
      }
      return alive && my === token;
    },
    end() {
      alive = false;
      token++;
      for (const t of timers) clearTimeout(t);
      timers.clear();
      audio.stop();
    },
  };
}

// Star jar sticker: glass, lid, star fill that rises with the count.
export function jarSVG(count) {
  const level = Math.min(1, count / 30);
  const top = 118 - level * 74;
  return `<svg viewBox="-10 -10 140 160" aria-hidden="true">
    <g transform="translate(0 5)" opacity=".16"><path d="M22 30H98V120Q98 136 82 136H38Q22 136 22 120Z" fill="${INK}" stroke="${INK}" stroke-width="14" stroke-linejoin="round"/></g>
    <path d="M22 30H98V120Q98 136 82 136H38Q22 136 22 120Z" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round"/>
    <path d="M22 30H98V120Q98 136 82 136H38Q22 136 22 120Z" fill="#EAF8FF" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M25 ${top}H95V120Q95 133 82 133H38Q25 133 25 120Z" fill="${COL.sun}" class="jar-fill"/>
    <path d="M36 44V112" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>
    <rect x="16" y="14" width="88" height="20" rx="8" fill="${COL.pink}" stroke="${INK}" stroke-width="3.5"/>
    <text x="60" y="104" text-anchor="middle" font-family="ui-rounded, 'SF Pro Rounded', system-ui, sans-serif" font-weight="900" font-size="40" fill="${INK}" class="jar-count">${count}</text>
  </svg>`;
}

export function jarElement(count) {
  const j = el('div', 'jar', jarSVG(count));
  j.setAttribute('role', 'img');
  j.setAttribute('aria-label', 'Sklenička s hvězdičkami: ' + count);
  return j;
}

export function setJarCount(jar, count) {
  jar.innerHTML = jarSVG(count);
  jar.setAttribute('aria-label', 'Sklenička s hvězdičkami: ' + count);
  if (!reducedMotion()) jar.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
}

// A star sticker flies from one element to another (skipped with reduced motion).
export function flyStar(starSvg, fromEl, toEl) {
  if (reducedMotion()) return Promise.resolve();
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();
  const s = el('div', 'flying-star', starSvg);
  const size = 90;
  s.style.left = (a.left + a.width / 2 - size / 2) + 'px';
  s.style.top = (a.top + a.height / 2 - size / 2) + 'px';
  document.body.appendChild(s);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = s.animate([
    { transform: 'translate(0,0) scale(.6) rotate(0deg)', opacity: 1 },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 80}px) scale(1.2) rotate(140deg)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(.45) rotate(300deg)`, opacity: 0.9 },
  ], { duration: 750, easing: 'ease-in-out' });
  return anim.finished.catch(() => {}).then(() => s.remove());
}

// Character art and scene for one of the two friends.
export const LOOK = {
  unicorn: { scene: 'meadow', bubble: 'cloud', color: COL.pink },
  mermaid: { scene: 'reef', bubble: 'shell', color: COL.coral },
};

export function characterSVG(state, character, stage = growthStage(state, character), worn = state.worn[character] || []) {
  return character === 'mermaid' ? mermaidSVG(stage, worn) : unicornSVG(stage, worn);
}

export function sceneLayer(character) {
  return el('div', 'scene-layer', sceneSVG(LOOK[character].scene));
}
