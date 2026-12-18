import { test, assert, assertEqual, done } from './harness.mjs';
import { newState, introduce, recordAnswer, growthStage, mermaidUnlocked, effectiveOrder } from '../src/progress.js';
import { roundCharacter, roundOutcome, growPhrase, answerRecord } from '../src/outcome.js';

// Marks letters learned (3 first-try answers).
function learn(state, ids) {
  let s = state;
  for (const id of ids) {
    s = introduce(s, id);
    for (const day of ['2026-01-01', '2026-01-01', '2026-01-02']) s = recordAnswer(s, id, { firstTry: true, correct: true }, day).state;
  }
  return s;
}
const UNI16 = effectiveOrder(newState()).slice(0, 16);

test('roundCharacter: newLetter decides, else active', () => {
  const s = newState();
  assertEqual(roundCharacter(s, 'A'), 'unicorn');
  assertEqual(roundCharacter(s, 'B'), 'mermaid');
  assertEqual(roundCharacter(Object.assign({}, s, { active: 'mermaid' }), null), 'mermaid');
  assertEqual(roundCharacter(s, null), 'unicorn');
});

test('roundOutcome counts stars and maps accessories to characters', () => {
  const before = newState();
  const after = Object.assign({}, before, { stars: 4 });
  const o = roundOutcome(before, after, ['pink-bow', 'pearl-necklace']);
  assertEqual(o.stars, 4);
  assertEqual(o.accessories, [{ id: 'pink-bow', character: 'unicorn' }, { id: 'pearl-necklace', character: 'mermaid' }]);
  assertEqual(o.grew, []);
  assertEqual(o.mermaidUnlocked, false);
});

test('roundOutcome: the unicorn never grows, the mermaid does', () => {
  const before = learn(newState(), UNI16.slice(0, 4));
  const after = learn(before, UNI16.slice(4, 5));
  assertEqual(growthStage(after, 'unicorn'), 4);
  assertEqual(roundOutcome(before, after, []).grew, []);
  const all = learn(newState(), UNI16);
  const mer = learn(all, [effectiveOrder(all)[16]]);
  assertEqual(roundOutcome(all, mer, []).grew, [{ character: 'mermaid', from: 0, to: 1 }]);
});

test('roundOutcome detects mermaid unlock only on the transition', () => {
  const before = learn(newState(), UNI16.slice(0, 15));
  const after = learn(before, UNI16.slice(15));
  assert(!mermaidUnlocked(before) && mermaidUnlocked(after), 'fixture');
  const o = roundOutcome(before, after, []);
  assertEqual(o.mermaidUnlocked, true);
  assertEqual(o.grew, []);
  assertEqual(roundOutcome(after, after, []).mermaidUnlocked, false);
});

test('growPhrase uses named phrase only for default names', () => {
  const s = newState();
  assertEqual(growPhrase(s, 'unicorn'), 'grow-unicorn');
  assertEqual(growPhrase(s, 'mermaid'), 'grow-mermaid');
  const renamed = Object.assign({}, s, { names: { unicorn: 'Jiskra', mermaid: 'Elen' } });
  assertEqual(growPhrase(renamed, 'unicorn'), 'grow');
  assertEqual(growPhrase(renamed, 'mermaid'), 'grow-mermaid');
});

test('answerRecord: correct records once with firstTry, wrong only the first time', () => {
  assertEqual(answerRecord('correct', true, false), { firstTry: true, correct: true });
  assertEqual(answerRecord('correct', false, true), { firstTry: false, correct: true });
  assertEqual(answerRecord('wrong', false, false), { firstTry: false, correct: false });
  assertEqual(answerRecord('wrong', false, true), null);
  assertEqual(answerRecord('ignored', true, false), null);
});

done();
