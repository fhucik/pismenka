import { test, assert, assertEqual, done } from './harness.mjs';
import { DEFAULT_ORDER, characterOf } from '../src/letters.js';
import {
  newLetterWait, afterRound,
  newState, today, introduce, recordAnswer, learnedCount, growthStage, mermaidUnlocked,
  inProgress, nextNewLetter, effectiveOrder, addStars, UNICORN_ACC, MERMAID_ACC,
} from '../src/progress.js';

const ok = { firstTry: true, correct: true };

function answer(state, id, a, day) {
  return recordAnswer(state, id, a, day).state;
}

function withLearned(n) {
  let s = newState();
  for (const id of DEFAULT_ORDER.slice(0, n)) {
    s = introduce(s, id);
    s = answer(s, id, ok, '2026-01-01');
    s = answer(s, id, ok, '2026-01-01');
    s = answer(s, id, ok, '2026-01-02');
  }
  return s;
}

test('newState has names Dominik and Elen', () => {
  const s = newState();
  assertEqual(s.names, { unicorn: 'Dominik', mermaid: 'Elen' });
  assertEqual(s.version, 1);
  assertEqual(s.introducedOrder, []);
  assertEqual(s.active, 'unicorn');
});

test('accessory id lists have 16 and 15 unique ids', () => {
  assertEqual(UNICORN_ACC.length, 16);
  assertEqual(MERMAID_ACC.length, 15);
  assertEqual(new Set(UNICORN_ACC).size, 16);
  assertEqual(new Set(MERMAID_ACC).size, 15);
});

test('today uses local date', () => {
  assertEqual(today(new Date(2026, 0, 1, 23, 30)), '2026-01-01');
});

test('only first-try correct answers count toward learned', () => {
  let s = introduce(newState(), 'A');
  s = answer(s, 'A', ok, '2026-01-01');
  s = answer(s, 'A', ok, '2026-01-01');
  s = answer(s, 'A', { firstTry: false, correct: true }, '2026-01-01');
  s = answer(s, 'A', { firstTry: true, correct: false }, '2026-01-01');
  assertEqual(s.letters.A.learned, false);
  s = answer(s, 'A', ok, '2026-01-01');
  assertEqual(s.letters.A.learned, true);
});

test('2 first-try on day 1 plus 1 on day 2 is learned', () => {
  let s = introduce(newState(), 'A');
  s = answer(s, 'A', ok, '2026-01-01');
  s = answer(s, 'A', ok, '2026-01-01');
  s = answer(s, 'A', ok, '2026-01-02');
  assertEqual(s.letters.A.learned, true);
});

test('wrong answer increments wrong, not firstTryCorrect', () => {
  let s = introduce(newState(), 'A');
  s = answer(s, 'A', { firstTry: true, correct: false }, '2026-01-01');
  assertEqual(s.letters.A.wrong, 1);
  assertEqual(s.letters.A.firstTryCorrect, 0);
});

test('first correct answer gives accessory once', () => {
  let s = introduce(newState(), 'A');
  const r1 = recordAnswer(s, 'A', ok, '2026-01-01');
  assertEqual(r1.newAccessory, UNICORN_ACC[0]);
  assertEqual(r1.state.accessories.unicorn, [UNICORN_ACC[0]]);
  const r2 = recordAnswer(r1.state, 'A', ok, '2026-01-01');
  assertEqual(r2.newAccessory, null);
  assertEqual(r2.state.accessories.unicorn.length, 1);
});

test('accessory goes to the right character, Nth earned is ACC[N]', () => {
  let s = newState();
  for (const id of DEFAULT_ORDER.slice(0, 16)) {
    s = introduce(s, id);
    const r = recordAnswer(s, id, ok, '2026-01-01');
    s = r.state;
  }
  assertEqual(s.accessories.unicorn, UNICORN_ACC);
  assertEqual(s.accessories.mermaid, []);
  s = introduce(s, 'B');
  const r = recordAnswer(s, 'B', ok, '2026-01-01');
  assertEqual(r.newAccessory, MERMAID_ACC[0]);
  assertEqual(r.state.accessories.mermaid, [MERMAID_ACC[0]]);
  assertEqual(r.state.accessories.unicorn.length, 16);
});

test('stars +1 only for firstTry correct', () => {
  let s = introduce(newState(), 'A');
  s = answer(s, 'A', { firstTry: false, correct: true }, '2026-01-01');
  assertEqual(s.stars, 0);
  s = answer(s, 'A', { firstTry: true, correct: false }, '2026-01-01');
  assertEqual(s.stars, 0);
  s = answer(s, 'A', ok, '2026-01-01');
  assertEqual(s.stars, 1);
});

test('functions do not mutate input', () => {
  const s0 = newState();
  const before = JSON.stringify(s0);
  const s1 = introduce(s0, 'A');
  recordAnswer(s1, 'A', ok, '2026-01-01');
  assertEqual(JSON.stringify(s0), before);
});

test('the unicorn stays full size and the mermaid wakes with all unicorn letters', () => {
  for (const n of [0, 1, 4, 5, 9, 13, 15, 16]) {
    const s = withLearned(n);
    assertEqual(learnedCount(s, 'unicorn'), n);
    assertEqual(growthStage(s, 'unicorn'), 4, 'learned ' + n);
    assertEqual(mermaidUnlocked(s), n >= 16, 'unlock at ' + n);
  }
});

test('nextNewLetter is null with 3 in progress, otherwise next by order', () => {
  let s = newState();
  assertEqual(nextNewLetter(s), 'A');
  s = introduce(s, 'A');
  s = introduce(s, 'M');
  assertEqual(inProgress(s), ['A', 'M']);
  assertEqual(nextNewLetter(s), 'E');
  s = introduce(s, 'E');
  assertEqual(nextNewLetter(s), null);
  s = answer(s, 'A', ok, '2026-01-01');
  s = answer(s, 'A', ok, '2026-01-01');
  s = answer(s, 'A', ok, '2026-01-02');
  assertEqual(inProgress(s), ['M', 'E']);
  assertEqual(nextNewLetter(s), 'O');
});

test('nextNewLetter offers only unicorn letters until the mermaid is unlocked', () => {
  let s = withLearned(14);
  for (const id of DEFAULT_ORDER.slice(14, 16)) s = introduce(s, id);
  assertEqual(nextNewLetter(s), null);
  assertEqual(nextNewLetter(withLearned(16)), 'B');
});

test('nextNewLetter honors knownFirst', () => {
  const s = Object.assign(newState(), { knownFirst: ['S', 'Ř'] });
  assertEqual(nextNewLetter(s), 'S');
});

test('editing knownFirst after introducing does not reshuffle characters', () => {
  let s = introduce(introduce(newState(), 'A'), 'M');
  s = Object.assign({}, s, { knownFirst: ['Ř'] });
  assertEqual(characterOf('A', effectiveOrder(s)), 'unicorn');
  assertEqual(characterOf('M', effectiveOrder(s)), 'unicorn');
  assertEqual(nextNewLetter(s), 'Ř');
  assertEqual(effectiveOrder(s).slice(0, 3), ['A', 'M', 'Ř']);
  assertEqual(effectiveOrder(s).length, 31);
  assertEqual(new Set(effectiveOrder(s)).size, 31);
});

test('a letter is learned after 3 first-try answers on the same day', () => {
  let s = introduce(newState(), 'A');
  for (let i = 0; i < 2; i++) s = answer(s, 'A', ok, '2026-01-01');
  assertEqual(s.letters.A.learned, false);
  s = answer(s, 'A', ok, '2026-01-01');
  assertEqual(s.letters.A.learned, true);
});

test('a letter with 3 first-try answers on the same day no longer blocks a new letter (bug: stuck on A M E)', () => {
  let s = introduce(introduce(introduce(newState(), 'A'), 'M'), 'E');
  assertEqual(nextNewLetter(s), null);
  for (let i = 0; i < 3; i++) s = answer(s, 'A', ok, '2026-01-01');
  assertEqual(inProgress(s), ['M', 'E']);
  assertEqual(nextNewLetter(s), 'O');
});

test('addStars adds stars without touching letters and without mutating', () => {
  const s0 = newState();
  const before = JSON.stringify(s0);
  const s1 = addStars(s0, 2);
  assertEqual(s1.stars, 2);
  assertEqual(JSON.stringify(s1.letters), JSON.stringify(s0.letters));
  assertEqual(JSON.stringify(s0), before);
  assertEqual(addStars(s1, -3).stars, 2);
});

test('newLetterWait says why no new letter comes', () => {
  assertEqual(newLetterWait(newState()), null);
  let s = introduce(introduce(introduce(withLearned(8), 'U'), 'P'), 'V');
  assertEqual(newLetterWait(s), { reason: 'learning', letters: ['U', 'P', 'V'], full: false });
  s = withLearned(15);
  s = introduce(s, DEFAULT_ORDER[15]);
  assertEqual(newLetterWait(s), { reason: 'unicorn', letters: [DEFAULT_ORDER[15]] });
  assertEqual(newLetterWait(withLearned(16)), null);
});

test('a slow letter does not block: after 2 rounds without a new letter one comes anyway, at most 4 learning (bug: stuck on J)', () => {
  let s = introduce(introduce(introduce(withLearned(9), 'P'), 'V'), 'J');
  assertEqual(nextNewLetter(s), null);
  s = afterRound(s, false);
  assertEqual(nextNewLetter(s), null);
  s = afterRound(s, false);
  assertEqual(nextNewLetter(s), 'N');
  s = afterRound(introduce(s, 'N'), true);
  assertEqual(s.sinceNew, 0);
  s = afterRound(afterRound(s, false), false);
  assertEqual(inProgress(s).length, 4);
  assertEqual(nextNewLetter(s), null);
  assertEqual(nextNewLetter(Object.assign({}, s, { sinceNew: undefined })), null);
});

done();
