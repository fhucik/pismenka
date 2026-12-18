import { test, assert, assertEqual, done } from './harness.mjs';
import { LETTERS, DEFAULT_ORDER, orderFor, characterOf } from '../src/letters.js';

const ALL = ['A','B','C','Č','D','Ď','E','F','G','H','CH','I','J','K','L','M','N','Ň','O','P','R','Ř','S','Š','T','Ť','U','V','Y','Z','Ž'];

test('has 31 letters with unique ids covering the list', () => {
  assertEqual(LETTERS.length, 31);
  const ids = LETTERS.map(l => l.id);
  assertEqual(new Set(ids).size, 31);
  assertEqual([...ids].sort(), [...ALL].sort());
});

test('DEFAULT_ORDER matches spec', () => {
  assertEqual(DEFAULT_ORDER, ['A','M','E','O','L','I','S','T','U','P','V','J','N','K','D','Y','B','Z','C','H','R','G','F','Š','Č','Ž','Ř','CH','Ď','Ť','Ň']);
});

test('orderFor puts known letters first without duplicates', () => {
  const o = orderFor(['S', 'Ř']);
  assertEqual(o.slice(0, 4), ['S', 'Ř', 'A', 'M']);
  assertEqual(o.length, 31);
  assertEqual(new Set(o).size, 31);
});

test('orderFor ignores unknown ids and dedupes', () => {
  const o = orderFor(['S', 'X', 'S']);
  assertEqual(o[0], 'S');
  assertEqual(o[1], 'A');
  assertEqual(o.length, 31);
  assertEqual(orderFor([]), DEFAULT_ORDER);
});

test('characterOf splits 16 unicorn / 15 mermaid', () => {
  assertEqual(characterOf('Y', DEFAULT_ORDER), 'unicorn');
  assertEqual(characterOf('B', DEFAULT_ORDER), 'mermaid');
  assertEqual(DEFAULT_ORDER.filter(id => characterOf(id, DEFAULT_ORDER) === 'unicorn').length, 16);
});

test('every word starts with its glyph (Y: no Czech word starts with it, so it only contains it) and has emoji and sound', () => {
  for (const l of LETTERS) {
    assertEqual(l.id, l.glyph);
    const w = l.word.toUpperCase();
    assert(l.id === 'Y' ? w.includes('Y') : w.startsWith(l.glyph), l.id + ' word ' + l.word);
    assert(l.emoji.length > 0, l.id + ' emoji');
    assert(l.soundText.length > 0, l.id + ' sound');
  }
});

done();
