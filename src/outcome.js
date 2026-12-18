// Pure round logic shared by the game screens: whose round it is, what to record, what to celebrate.
import { characterOf } from './letters.js';
import { effectiveOrder, growthStage, mermaidUnlocked, UNICORN_ACC } from './progress.js';

const CHARACTERS = ['unicorn', 'mermaid'];

// The round belongs to the new letter's character; without a new letter to the active one.
export function roundCharacter(state, newLetter) {
  if (newLetter) return characterOf(newLetter, effectiveOrder(state));
  return state.active === 'mermaid' ? 'mermaid' : 'unicorn';
}

// What a controller answer result should record: a correct answer once (with firstTry),
// a wrong answer only the first time per question, nothing for ignored taps.
export function answerRecord(result, firstTry, wrongRecorded) {
  if (result === 'correct') return { firstTry, correct: true };
  if (result === 'wrong' && !wrongRecorded) return { firstTry: false, correct: false };
  return null;
}

// Compares the state before and after a round.
export function roundOutcome(before, after, accessories) {
  const grew = [];
  for (const character of CHARACTERS) {
    const from = growthStage(before, character);
    const to = growthStage(after, character);
    if (to > from) grew.push({ character, from, to });
  }
  return {
    stars: Math.max(0, after.stars - before.stars),
    accessories: accessories.map((id) => ({ id, character: UNICORN_ACC.includes(id) ? 'unicorn' : 'mermaid' })),
    grew,
    mermaidUnlocked: !mermaidUnlocked(before) && mermaidUnlocked(after),
  };
}

// Recorded phrases say "Dominik"/"Elen"; a renamed character gets the generic line.
export function growPhrase(state, character) {
  if (character === 'mermaid') return state.names.mermaid === 'Elen' ? 'grow-mermaid' : 'grow';
  return state.names.unicorn === 'Dominik' ? 'grow-unicorn' : 'grow';
}
