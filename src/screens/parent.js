// Parents' corner: a plain readable Czech form (the only screen with text meant for adults).
import { DEFAULT_ORDER, LETTERS } from '../letters.js';
import { toggleKnown, setName, resetProgress, NAME_MAX, LEARNED_AT, newLetterWait } from '../progress.js';
import { el, sceneLayer } from './common.js';

const BY_ID = Object.fromEntries(LETTERS.map((l) => [l.id, l]));

function section(title, intro) {
  const s = el('section', 'parent-section');
  s.appendChild(el('h2', null, title));
  if (intro) s.appendChild(el('p', 'parent-note', intro));
  return s;
}

function knownLetters(ctx, root) {
  const s = section('Známá písmena', 'Označ písmena, která už dcera zná. Přijdou na řadu jako první. Písmena, která se už v appce učí, nejdou změnit. U nich vidíš, jestli je umí, nebo kolikrát je napoprvé poznala.');
  const grid = el('div', 'parent-letters');
  const boxes = {};
  for (const id of DEFAULT_ORDER) {
    const l = BY_ID[id];
    const introduced = !!(ctx.state.letters[id] || {}).introduced;
    const label = el('label', 'parent-letter' + (introduced ? ' is-learning' : ''));
    const box = el('input');
    box.type = 'checkbox';
    box.checked = introduced || ctx.state.knownFirst.includes(id);
    box.disabled = introduced;
    box.addEventListener('change', () => {
      ctx.setState((st) => toggleKnown(st, id));
      box.checked = ctx.state.knownFirst.includes(id);
    });
    boxes[id] = box;
    label.appendChild(box);
    label.appendChild(el('span', 'parent-glyph', l.glyph));
    if (introduced) {
      const st = ctx.state.letters[id];
      label.appendChild(el('span', 'parent-sub', st.learned ? 'umí ✓' : 'učí se ' + Math.min(st.firstTryCorrect, LEARNED_AT) + '/' + LEARNED_AT));
    }
    grid.appendChild(label);
  }
  s.appendChild(grid);
  const wait = newLetterWait(ctx.state);
  if (wait) {
    const glyphs = wait.letters.map((id) => BY_ID[id].glyph).join(', ');
    s.appendChild(el('p', 'parent-note parent-wait', wait.reason === 'learning'
      ? (wait.full
        ? 'Učí se 4 písmena najednou (' + glyphs + '). Nové přijde, až jedno z nich umí (' + LEARNED_AT + '× správně napoprvé).'
        : 'Učí se písmena ' + glyphs + '. Nové přijde, až jedno z nich umí, nejpozději za 2 kola.')
      : 'Nové písmeno přijde, až umí všechna písmena jednorožce. Zbývá: ' + glyphs + '.'));
  }
  root.appendChild(s);
}

function names(ctx, root) {
  const s = section('Jména', 'Nejvýše ' + NAME_MAX + ' znaků. Prázdné pole ponechá dosavadní jméno.');
  const form = el('div', 'parent-names');
  for (const [ch, text] of [['unicorn', 'Jednorožec'], ['mermaid', 'Mořská panna']]) {
    const label = el('label', 'parent-field');
    label.appendChild(el('span', null, text));
    const input = el('input');
    input.type = 'text';
    input.maxLength = NAME_MAX;
    input.value = ctx.state.names[ch];
    input.autocomplete = 'off';
    input.addEventListener('change', () => {
      ctx.setState((st) => setName(st, ch, input.value));
      input.value = ctx.state.names[ch];
    });
    label.appendChild(input);
    form.appendChild(label);
  }
  s.appendChild(form);
  root.appendChild(s);
}

function music(ctx, root) {
  const s = section('Hudba');
  const label = el('label', 'parent-switch');
  const box = el('input');
  box.type = 'checkbox';
  box.setAttribute('role', 'switch');
  box.checked = !!ctx.state.music;
  box.addEventListener('change', () => {
    ctx.setState((st) => Object.assign({}, st, { music: box.checked }));
    ctx.music.setEnabled(box.checked);
  });
  label.appendChild(box);
  label.appendChild(el('span', null, 'Hudba na pozadí'));
  s.appendChild(label);
  root.appendChild(s);
}

function reset(ctx, root) {
  const s = section('Smazat postup', 'Smaže hvězdičky, doplňky, naučená a označená písmena. Jména a nastavení hudby zůstanou.');
  const row = el('div', 'parent-row');
  const ask = el('button', 'parent-btn parent-danger', 'Smazat postup');
  ask.type = 'button';
  const confirm = el('div', 'parent-confirm');
  confirm.hidden = true;
  confirm.appendChild(el('p', null, 'Opravdu smazat? Tohle nejde vrátit zpět.'));
  const yes = el('button', 'parent-btn parent-danger', 'Ano, smazat všechno');
  yes.type = 'button';
  const no = el('button', 'parent-btn', 'Zrušit');
  no.type = 'button';
  ask.addEventListener('click', () => { ask.hidden = true; confirm.hidden = false; no.focus(); });
  no.addEventListener('click', () => { confirm.hidden = true; ask.hidden = false; ask.focus(); });
  yes.addEventListener('click', () => {
    ctx.setState(resetProgress);
    ctx.go('home');
  });
  const buttons = el('div', 'parent-row');
  buttons.appendChild(yes);
  buttons.appendChild(no);
  confirm.appendChild(buttons);
  row.appendChild(ask);
  s.appendChild(row);
  s.appendChild(confirm);
  root.appendChild(s);
}

export function render(root, ctx) {
  const screen = el('div', 'screen parent');
  screen.appendChild(sceneLayer('unicorn'));

  const scroll = el('div', 'parent-scroll');
  const page = el('main', 'parent-page');

  const head = el('div', 'parent-head');
  const back = el('button', 'parent-btn', '← Zpět');
  back.type = 'button';
  back.addEventListener('click', () => ctx.go('home'));
  head.appendChild(back);
  head.appendChild(el('h1', null, 'Pro rodiče'));
  page.appendChild(head);

  knownLetters(ctx, page);
  names(ctx, page);
  music(ctx, page);

  const listen = section('Poslech zvuků');
  const link = el('a', 'parent-btn parent-link', 'Poslech zvuků');
  link.href = 'listen.html';
  listen.appendChild(link);
  page.appendChild(listen);

  reset(ctx, page);

  scroll.appendChild(page);
  screen.appendChild(scroll);
  root.appendChild(screen);
  return () => {};
}
