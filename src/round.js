// Round builder: picks 6 questions (target + answer options). Pure apart from the rng.
import { effectiveOrder, nextNewLetter } from './progress.js';
import { LETTERS } from './letters.js';

export const ROUND_SIZE = 6;
const LEARNED_WEIGHT = 0.3;

function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

function weightOf(state, id) {
  const l = state.letters[id];
  if (!l) return 1;
  return l.learned ? LEARNED_WEIGHT : 1 + l.wrong;
}

function weightedPick(state, ids, rng) {
  let total = 0;
  for (const id of ids) total += weightOf(state, id);
  let r = rng() * total;
  for (const id of ids) {
    r -= weightOf(state, id);
    if (r < 0) return id;
  }
  return ids[ids.length - 1];
}

// Positions for the newLetter: two slots, preferably not adjacent.
function newLetterSlots(rng) {
  const first = Math.floor(rng() * ROUND_SIZE);
  const others = [];
  for (let i = 0; i < ROUND_SIZE; i++) if (Math.abs(i - first) > 1) others.push(i);
  return [first, others[Math.floor(rng() * others.length)]];
}

function pickTargets(state, candidates, newLetter, rng) {
  const targets = new Array(ROUND_SIZE).fill(null);
  if (newLetter) for (const i of newLetterSlots(rng)) targets[i] = newLetter;
  for (let i = 0; i < ROUND_SIZE; i++) {
    if (targets[i]) continue;
    const avoid = [targets[i - 1], targets[i + 1]];
    let pool = candidates.filter((id) => !avoid.includes(id));
    if (pool.length === 0) pool = candidates.filter((id) => id !== targets[i - 1]);
    if (pool.length === 0) pool = candidates;
    targets[i] = weightedPick(state, pool, rng);
  }
  return targets;
}

function optionsFor(state, target, introduced, count, rng) {
  const picked = shuffle(introduced.filter((id) => id !== target), rng).slice(0, count - 1);
  if (picked.length < count - 1) {
    // Too few introduced letters: fill from the next letters in order (not yet introduced).
    for (const id of effectiveOrder(state)) {
      if (picked.length >= count - 1) break;
      if (id !== target && !introduced.includes(id) && !picked.includes(id)) picked.push(id);
    }
  }
  return shuffle(picked.concat([target]), rng);
}

// How many answers to choose from, by unlocked letters: 2, then 3, 4 from half the alphabet, 5 from three quarters.
export function optionCount(unlocked) {
  if (unlocked < 4) return 2;
  if (unlocked >= Math.ceil(LETTERS.length * 0.75)) return 5;
  if (unlocked >= Math.ceil(LETTERS.length * 0.5)) return 4;
  return 3;
}

// Does NOT introduce newLetter; the caller does. newLetter counts as introduced here.
export function buildRound(state, rng = Math.random) {
  const newLetter = nextNewLetter(state);
  const introduced = state.introducedOrder.slice();
  if (newLetter && !introduced.includes(newLetter)) introduced.push(newLetter);
  const count = optionCount(introduced.length);
  const targets = pickTargets(state, introduced, newLetter, rng);
  return {
    newLetter,
    questions: targets.map((target) => ({ target, options: optionsFor(state, target, introduced, count, rng) })),
  };
}

// One question's answer state: the first correct answer resolves it, later taps are ignored.
export function createQuestionController(question) {
  let resolved = false;
  let wrongSeen = false;
  return {
    answer(letterId) {
      if (resolved) return 'ignored';
      if (letterId === question.target) {
        resolved = true;
        return 'correct';
      }
      wrongSeen = true;
      return 'wrong';
    },
    get firstTry() {
      return !wrongSeen;
    },
  };
}
