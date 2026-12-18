import { test, assert, assertEqual, done } from './harness.mjs';
import { newState, introduce, recordAnswer, effectiveOrder, toggleWorn } from '../src/progress.js';
import { albumItems, tiltOf } from '../src/screens/album.js';

const ok = { firstTry: true, correct: true };

function learned(state, id) {
  let s = introduce(state, id);
  for (const day of ['2026-01-01', '2026-01-01', '2026-01-02']) s = recordAnswer(s, id, ok, day).state;
  return s;
}

test('album lists all 31 letters in effective order', () => {
  const s = introduce(newState(), 'Ř');
  const items = albumItems(s);
  assertEqual(items.map((i) => i.id), effectiveOrder(s));
  assertEqual(items.length, 31);
  assertEqual(items[0].glyph, 'Ř');
});

test('album item status: learned, introduced or locked', () => {
  let s = learned(newState(), 'A');
  s = introduce(s, 'M');
  const items = albumItems(s);
  assertEqual(items.find((i) => i.id === 'A').status, 'learned');
  assertEqual(items.find((i) => i.id === 'M').status, 'introduced');
  assertEqual(items.find((i) => i.id === 'E').status, 'locked');
  assertEqual(items.find((i) => i.id === 'CH').status, 'locked');
});

test('first 16 letters belong to the unicorn, the rest to the mermaid', () => {
  const items = albumItems(newState());
  assert(items.slice(0, 16).every((i) => i.character === 'unicorn'), 'unicorn letters');
  assert(items.slice(16).every((i) => i.character === 'mermaid'), 'mermaid letters');
});

test('tilt is deterministic, within ±3 degrees and varied', () => {
  const tilts = albumItems(newState()).map((i) => i.tilt);
  for (const t of tilts) assert(t >= -3 && t <= 3, 'tilt out of range: ' + t);
  assertEqual(tiltOf('A'), tiltOf('A'));
  assert(new Set(tilts).size >= 5, 'tilts should vary');
});

test('toggleWorn adds and removes for one character only', () => {
  let s = newState();
  s.accessories = { unicorn: ['pink-bow', 'star-forehead'], mermaid: ['pearl-necklace'] };
  const s1 = toggleWorn(s, 'unicorn', 'pink-bow');
  assertEqual(s1.worn.unicorn, ['pink-bow']);
  assertEqual(s1.worn.mermaid, []);
  assertEqual(s.worn.unicorn, [], 'input not mutated');
  const s2 = toggleWorn(s1, 'unicorn', 'pink-bow');
  assertEqual(s2.worn.unicorn, []);
});

test('toggleWorn ignores accessories not earned', () => {
  const s = newState();
  assertEqual(toggleWorn(s, 'unicorn', 'diamond-tiara').worn.unicorn, []);
});

done();
