// Letter data: 31 Czech uppercase letters, their example words and sounds.
const L = (glyph, word, emoji, soundText) => ({ id: glyph, glyph, word, emoji, soundText });

export const LETTERS = [
  L('A', 'Auto', '🚗', 'aaa'),
  L('B', 'Banán', '🍌', 'bé'),
  L('C', 'Cibule', '🧅', 'cé'),
  L('Č', 'Čepice', '🧢', 'čé'),
  L('D', 'Dort', '🎂', 'dé'),
  L('Ď', 'Ďatel', '🐦', 'ďé'),
  L('E', 'Elefant', '🐘', 'eee'),
  L('F', 'Fotbal', '⚽', 'fff'),
  L('G', 'Gorila', '🦍', 'gé'),
  L('H', 'Houba', '🍄', 'hhh'),
  L('CH', 'Chobotnice', '🐙', 'chchch'),
  L('I', 'Ibišek', '🌺', 'iii'),
  L('J', 'Jablko', '🍎', 'jjj'),
  L('K', 'Kočka', '🐱', 'ká'),
  L('L', 'Lev', '🦁', 'lll'),
  L('M', 'Medvěd', '🐻', 'mmm'),
  L('N', 'Nos', '👃', 'nnn'),
  L('Ň', 'Ňufák', '🐶', 'ňňň'),
  L('O', 'Ovce', '🐑', 'ooo'),
  L('P', 'Papoušek', '🦜', 'pé'),
  L('R', 'Ryba', '🐟', 'rrr'),
  L('Ř', 'Řízek', '🍗', 'řřř'),
  L('S', 'Slunce', '☀️', 'sss'),
  L('Š', 'Šaty', '👗', 'ššš'),
  L('T', 'Tygr', '🐯', 'té'),
  L('Ť', 'Ťapka', '🐾', 'ťé'),
  L('U', 'Ucho', '👂', 'uuu'),
  L('V', 'Vlak', '🚂', 'vvv'),
  L('Y', 'Yo-yo', '🪀', 'yyy'),
  L('Z', 'Zebra', '🦓', 'zzz'),
  L('Ž', 'Žirafa', '🦒', 'žžž'),
];

export const DEFAULT_ORDER = [
  'A', 'M', 'E', 'O', 'L', 'I', 'S', 'T', 'U', 'P', 'V', 'J', 'N', 'K', 'D', 'Y',
  'B', 'Z', 'C', 'H', 'R', 'G', 'F', 'Š', 'Č', 'Ž', 'Ř', 'CH', 'Ď', 'Ť', 'Ň',
];

const UNICORN_COUNT = 16;

// Known letters first (given order, unknown ids ignored, deduped), then the rest of DEFAULT_ORDER.
export function orderFor(knownFirst) {
  const result = [];
  for (const id of knownFirst || []) {
    if (DEFAULT_ORDER.includes(id) && !result.includes(id)) result.push(id);
  }
  for (const id of DEFAULT_ORDER) {
    if (!result.includes(id)) result.push(id);
  }
  return result;
}

// The first 16 letters of an order belong to the unicorn, the rest to the mermaid.
export function characterOf(letterId, order) {
  return order.indexOf(letterId) < UNICORN_COUNT ? 'unicorn' : 'mermaid';
}
