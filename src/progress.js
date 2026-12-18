// Progress model: pure functions, every update returns a new state.
import { LETTERS, orderFor, characterOf } from './letters.js';

// Accessory ids in the order they are earned. The art module draws exactly these.
export const UNICORN_ACC = [
  'pink-bow', 'star-forehead', 'rainbow-mane', 'fairy-wings',
  'flower-wreath', 'heart-necklace', 'glitter-hooves', 'moon-charm',
  'butterfly-clip', 'sparkly-saddle', 'rainbow-tail', 'cloud-slippers',
  'golden-bells', 'ribbon-braid', 'sun-pendant', 'diamond-tiara',
];
export const MERMAID_ACC = [
  'pearl-necklace', 'shell-crown', 'glitter-tail', 'starfish-clip',
  'coral-bracelet', 'seaweed-ribbon', 'bubble-wand', 'sea-flower',
  'rainbow-scales', 'shell-top', 'pearl-earrings', 'dolphin-friend',
  'sparkle-fin', 'moonstone-pendant', 'sea-queen-tiara',
];

const ACC = { unicorn: UNICORN_ACC, mermaid: MERMAID_ACC };

function newLetter() {
  return { introduced: false, firstTryCorrect: 0, days: [], wrong: 0, learned: false, accessoryGiven: false };
}

export function newState() {
  const letters = {};
  for (const l of LETTERS) letters[l.id] = newLetter();
  return {
    version: 1,
    letters,
    introducedOrder: [],
    stars: 0,
    accessories: { unicorn: [], mermaid: [] },
    worn: { unicorn: [], mermaid: [] },
    names: { unicorn: 'Dominik', mermaid: 'Elen' },
    knownFirst: [],
    music: true,
    active: 'unicorn',
  };
}

// Local date as YYYY-MM-DD (not UTC).
export function today(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return date.getFullYear() + '-' + p(date.getMonth() + 1) + '-' + p(date.getDate());
}

// Introduced letters (in introduction order), then parent's known letters, then the default order.
export function effectiveOrder(state) {
  const intro = state.introducedOrder;
  return intro.concat(orderFor(state.knownFirst).filter((id) => !intro.includes(id)));
}

function withLetter(state, id, patch) {
  const letters = Object.assign({}, state.letters);
  letters[id] = Object.assign({}, state.letters[id] || newLetter(), patch);
  return Object.assign({}, state, { letters });
}

export function introduce(state, letterId) {
  if ((state.letters[letterId] || {}).introduced) return state;
  const next = withLetter(state, letterId, { introduced: true });
  next.introducedOrder = state.introducedOrder.concat([letterId]);
  return next;
}

// A letter is learned after this many first-try correct answers (any day, even the same one).
export const LEARNED_AT = 3;

export function recordAnswer(state, letterId, { firstTry, correct }, day) {
  const cur = state.letters[letterId] || newLetter();
  const patch = {};
  let stars = state.stars;
  if (!correct) {
    patch.wrong = cur.wrong + 1;
  } else if (firstTry) {
    patch.firstTryCorrect = cur.firstTryCorrect + 1;
    patch.days = cur.days.includes(day) ? cur.days : cur.days.concat([day]);
    stars += 1;
  }
  let newAccessory = null;
  let accessories = state.accessories;
  if (correct && cur.introduced && !cur.accessoryGiven) {
    const ch = characterOf(letterId, effectiveOrder(state));
    const id = ACC[ch][state.accessories[ch].length];
    if (id) {
      newAccessory = id;
      accessories = Object.assign({}, accessories, { [ch]: accessories[ch].concat([id]) });
    }
    patch.accessoryGiven = true;
  }
  const merged = Object.assign({}, cur, patch);
  patch.learned = merged.learned || merged.firstTryCorrect >= LEARNED_AT;
  const next = withLetter(state, letterId, patch);
  next.stars = stars;
  next.accessories = accessories;
  return { state: next, newAccessory };
}

function lettersOf(state, character) {
  const order = effectiveOrder(state);
  return order.filter((id) => characterOf(id, order) === character);
}

export function learnedCount(state, character) {
  return lettersOf(state, character).filter((id) => (state.letters[id] || {}).learned).length;
}

// The unicorn no longer grows: it is a full-size friend from the start, so accessories show well.
export const UNICORN_STAGE = 4;

// Mermaid: pearl (0) until her first learned letter, then she grows evenly; the crown (5) only with all letters.
export function growthStage(state, character) {
  if (character === 'unicorn') return UNICORN_STAGE;
  const total = lettersOf(state, character).length;
  const n = learnedCount(state, character);
  if (n === 0) return 0;
  if (n >= total) return 5;
  return Math.min(4, 1 + Math.floor(((n - 1) * 4) / (total - 1)));
}

// The mermaid wakes once every unicorn letter is learned.
export function mermaidUnlocked(state) {
  return learnedCount(state, 'unicorn') >= lettersOf(state, 'unicorn').length;
}

export function inProgress(state) {
  return state.introducedOrder.filter((id) => !state.letters[id].learned);
}

// Normally at most 3 letters are learned at once. A slow letter must not block the rest, though:
// after SLOW_ROUNDS rounds without a new letter one comes anyway, up to MAX_LEARNING at once.
const SLOW_ROUNDS = 2;
const MAX_LEARNING = 4;

export function nextNewLetter(state) {
  const learning = inProgress(state).length;
  if (learning >= MAX_LEARNING || (learning >= 3 && (state.sinceNew || 0) < SLOW_ROUNDS)) return null;
  const order = effectiveOrder(state);
  const open = mermaidUnlocked(state) ? null : 'unicorn';
  return order.find((id) => !state.letters[id].introduced && (!open || characterOf(id, order) === open)) || null;
}

// Counts finished rounds since the last new letter (feeds the slow-letter rule in nextNewLetter).
export function afterRound(state, hadNewLetter) {
  return Object.assign({}, state, { sinceNew: hadNewLetter ? 0 : (state.sinceNew || 0) + 1 });
}

// Why no new letter comes now (for the parents' corner): null when one will come,
// 'learning' while 3 letters are still being learned, 'unicorn' while the mermaid still sleeps.
export function newLetterWait(state) {
  if (nextNewLetter(state)) return null;
  const learning = inProgress(state);
  if (learning.length >= 3) return { reason: 'learning', letters: learning, full: learning.length >= MAX_LEARNING };
  if (!mermaidUnlocked(state)) return { reason: 'unicorn', letters: lettersOf(state, 'unicorn').filter((id) => !state.letters[id].learned) };
  return null;
}

// Adds stars (never negative, never fractional); letters and everything else stay as they are.
export function addStars(state, n) {
  return Object.assign({}, state, { stars: state.stars + Math.max(0, n | 0) });
}

// Puts an earned accessory on the character, or takes it off.
export function toggleWorn(state, character, accessoryId) {
  const current = state.worn[character] || [];
  let next;
  if (current.includes(accessoryId)) next = current.filter((id) => id !== accessoryId);
  else if ((state.accessories[character] || []).includes(accessoryId)) next = current.concat([accessoryId]);
  else return state;
  return Object.assign({}, state, { worn: Object.assign({}, state.worn, { [character]: next }) });
}

// ---- Parents' corner: pure helpers ----

// Marks or unmarks a letter as already known. Introduced letters cannot be changed (they are already learning).
// Tap order is kept: the letter marked first goes first.
export function toggleKnown(state, letterId) {
  if ((state.letters[letterId] || {}).introduced) return state;
  const known = state.knownFirst.includes(letterId)
    ? state.knownFirst.filter((id) => id !== letterId)
    : state.knownFirst.concat([letterId]);
  return Object.assign({}, state, { knownFirst: known });
}

export const NAME_MAX = 20;

// Trimmed name of at most NAME_MAX characters; empty input keeps the previous name.
export function sanitizeName(input, previous) {
  const name = String(input == null ? '' : input).trim().slice(0, NAME_MAX).trim();
  return name || previous;
}

export function setName(state, character, input) {
  const name = sanitizeName(input, state.names[character]);
  if (name === state.names[character]) return state;
  return Object.assign({}, state, { names: Object.assign({}, state.names, { [character]: name }) });
}

// Fresh progress, but the parents' choices for names and music stay.
export function resetProgress(state) {
  return Object.assign(newState(), { names: Object.assign({}, state.names), music: state.music });
}
