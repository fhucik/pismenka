import { test, assertEqual, assert, done } from './harness.mjs';
import { newState, introduce, toggleKnown, sanitizeName, setName, resetProgress, effectiveOrder } from '../src/progress.js';

test('toggleKnown keeps tap order and toggles off', () => {
  let s = newState();
  s = toggleKnown(s, 'S');
  s = toggleKnown(s, 'Ř');
  assertEqual(s.knownFirst, ['S', 'Ř']);
  s = toggleKnown(s, 'S');
  assertEqual(s.knownFirst, ['Ř']);
  s = toggleKnown(s, 'S');
  assertEqual(s.knownFirst, ['Ř', 'S']);
});

test('toggleKnown ignores introduced letters and does not mutate', () => {
  const s0 = introduce(newState(), 'A');
  assert(toggleKnown(s0, 'A') === s0, 'introduced letter unchanged');
  const s1 = newState();
  toggleKnown(s1, 'S');
  assertEqual(s1.knownFirst, []);
});

test('known letters come first in the effective order', () => {
  const s = toggleKnown(toggleKnown(newState(), 'S'), 'Ř');
  assertEqual(effectiveOrder(s).slice(0, 3), ['S', 'Ř', 'A']);
});

test('sanitizeName trims, caps at 20 and keeps previous when empty', () => {
  assertEqual(sanitizeName('  Duha  ', 'Dominik'), 'Duha');
  assertEqual(sanitizeName('   ', 'Dominik'), 'Dominik');
  assertEqual(sanitizeName('', 'Dominik'), 'Dominik');
  assertEqual(sanitizeName(null, 'Dominik'), 'Dominik');
  assertEqual(sanitizeName('A'.repeat(30), 'x'), 'A'.repeat(20));
});

test('setName changes one character only', () => {
  const s = setName(newState(), 'mermaid', ' Ela ');
  assertEqual(s.names, { unicorn: 'Dominik', mermaid: 'Ela' });
  assert(setName(s, 'mermaid', '  ') === s, 'empty keeps state');
});

test('resetProgress keeps names and music, clears the rest', () => {
  let s = introduce(newState(), 'A');
  s = toggleKnown(s, 'S');
  s = setName(s, 'unicorn', 'Duha');
  s = Object.assign({}, s, { music: false, stars: 7, active: 'mermaid' });
  const r = resetProgress(s);
  assertEqual(r.names, { unicorn: 'Duha', mermaid: 'Elen' });
  assertEqual(r.music, false);
  assertEqual(r.stars, 0);
  assertEqual(r.knownFirst, []);
  assertEqual(r.introducedOrder, []);
  assertEqual(r.active, 'unicorn');
});

done();
