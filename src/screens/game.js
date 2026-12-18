// The finding game: hear a sound, tap the bubble with its letter. Six questions per round.
import { introduce, recordAnswer, today, afterRound } from '../progress.js';
import { buildRound, createQuestionController } from '../round.js';
import { roundCharacter, roundOutcome, answerRecord } from '../outcome.js';
import { ICONS, bubbleSVG, candyLetterSVG } from '../art/ui.js';
import { LETTERS } from '../letters.js';
import { PRAISES } from '../phrases.js';

// Last praise spoken, so the next one is different (kept across rounds).
let lastPraise = null;
import { el, iconButton, sceneLayer, characterSVG, lifetime, jarElement, setJarCount, flyStar, LOOK } from './common.js';

const glyphOf = (id) => LETTERS.find((l) => l.id === id).glyph;

// Builds a round, introduces its new letter and shows the intro first when there is one.
function startRound(ctx) {
  const before = ctx.state;
  const round = buildRound(before);
  const character = roundCharacter(before, round.newLetter);
  const play = { round, before, character };
  if (!round.newLetter) return play;
  ctx.setState((s) => introduce(s, round.newLetter));
  ctx.go('intro', {
    letter: round.newLetter,
    character,
    next: () => ctx.go('trace', { letter: round.newLetter, character, next: () => ctx.go('puzzle', { letter: round.newLetter, character, next: () => ctx.go('game', play) }) }),
  });
  return null;
}

// params: {} to start a new round, or { round, before, character } after the intro.
export function render(root, ctx, params) {
  const play = params.round ? params : startRound(ctx);
  if (!play) return null; // redirected to the intro
  const { round, before, character } = play;
  const look = LOOK[character];
  const life = lifetime(ctx.audio);

  const screen = el('div', 'screen game');
  screen.appendChild(sceneLayer(character));
  const top = el('div', 'game-top');
  const speaker = iconButton(ICONS.speaker, 'Zopakovat zvuk', 'speaker-btn');
  const jar = jarElement(ctx.state.stars);
  top.appendChild(speaker);
  top.appendChild(jar);
  const bubbles = el('div', 'bubbles');
  const friend = el('div', 'game-friend', characterSVG(ctx.state, character));
  screen.appendChild(top);
  screen.appendChild(bubbles);
  screen.appendChild(friend);
  root.appendChild(screen);

  const accessories = [];
  let qi = 0;
  let ctrl = null;
  let wrongRecorded = false;
  let locked = true; // true while a question resolves or the next one is being set up

  function question() { return round.questions[qi]; }

  function showQuestion() {
    const q = question();
    ctrl = createQuestionController(q);
    wrongRecorded = false;
    bubbles.replaceChildren();
    bubbles.dataset.count = String(q.options.length);
    q.options.forEach((id, i) => {
      const b = el('button', 'bubble bubble-' + look.bubble,
        `<span class="bubble-shape">${bubbleSVG(look.bubble)}</span><span class="bubble-letter">${candyLetterSVG(glyphOf(id), look.color)}</span>`);
      b.type = 'button';
      b.dataset.id = id;
      b.style.setProperty('--i', i);
      b.setAttribute('aria-label', 'Písmeno ' + glyphOf(id));
      b.addEventListener('click', () => onTap(id, b));
      bubbles.appendChild(b);
    });
    locked = false;
    life.say('find', 'sound-' + q.target);
  }

  function restartClass(node, cls) {
    node.classList.remove(cls);
    void node.offsetWidth; // restart the CSS animation
    node.classList.add(cls);
  }

  async function onTap(id, btn) {
    if (locked || !life.alive) return;
    const q = question();
    const result = ctrl.answer(id);
    const rec = answerRecord(result, ctrl.firstTry, wrongRecorded);
    if (result === 'ignored') return;

    if (result === 'wrong') {
      if (rec) {
        ctx.setState((s) => recordAnswer(s, q.target, rec, today()).state);
        wrongRecorded = true;
      }
      restartClass(btn, 'shake');
      const right = bubbles.querySelector(`[data-id="${CSS.escape(q.target)}"]`);
      if (right) restartClass(right, 'hint');
      life.say('again');
      return;
    }

    // Correct: lock synchronously so a fast second tap cannot count again or skip a question.
    locked = true;
    let gained = null;
    ctx.setState((s) => {
      const r = recordAnswer(s, q.target, rec, today());
      gained = r.newAccessory;
      return r.state;
    });
    if (gained) accessories.push(gained);
    ctx.audio.sfx('pop');
    btn.classList.add('popped');
    bubbles.classList.add('resolved');
    life.wait(160).then(() => { if (life.alive) ctx.audio.sfx('sparkle'); });
    const star = rec.firstTry
      ? flyStar(ICONS.star, btn, jar).then(() => { if (life.alive) setJarCount(jar, ctx.state.stars); })
      : Promise.resolve();
    const choices = PRAISES.filter((id) => id !== lastPraise);
    const praise = choices[Math.floor(Math.random() * choices.length)];
    lastPraise = praise;
    await Promise.all([life.say(praise), star, life.wait(700)]);
    if (!life.alive) return;
    bubbles.classList.remove('resolved');
    qi += 1;
    if (qi < round.questions.length) showQuestion();
    else finish();
  }

  function finish() {
    ctx.setState((s) => afterRound(s, !!round.newLetter));
    const outcome = roundOutcome(before, ctx.state, accessories);
    if (outcome.mermaidUnlocked) ctx.setState((s) => Object.assign({}, s, { active: 'mermaid' }));
    ctx.go('reward', { outcome, character, before });
  }

  speaker.addEventListener('click', () => {
    if (locked || !life.alive) return;
    life.say('find', 'sound-' + question().target);
  });

  showQuestion();
  return () => life.end();
}
