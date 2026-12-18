import { test, assert, assertEqual, done } from './harness.mjs';
import { newState, introduce, recordAnswer, nextNewLetter } from '../src/progress.js';
import { buildRound, createQuestionController, optionCount } from '../src/round.js';
import { DEFAULT_ORDER } from '../src/letters.js';

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function withIntroduced(ids) {
  let st = newState();
  for (const id of ids) st = introduce(st, id);
  return st;
}

test('round has 6 questions', () => {
  const st = withIntroduced(['A', 'M']);
  const r = buildRound(st, seeded(1));
  assertEqual(r.questions.length, 6);
  const allowed = ['A', 'M', r.newLetter];
  for (const q of r.questions) assert(allowed.includes(q.target), 'unexpected target ' + q.target);
});

test('options include target, are unique, count 2 when <4 introduced else 3', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const few = buildRound(withIntroduced(['A']), seeded(seed)); // A + newLetter = 2 introduced
    for (const q of few.questions) {
      assertEqual(q.options.length, 2);
      assert(q.options.includes(q.target), 'target missing');
      assertEqual(new Set(q.options).size, q.options.length);
    }
    const many = buildRound(withIntroduced(['A', 'M', 'E', 'O']), seeded(seed));
    for (const q of many.questions) {
      assertEqual(q.options.length, 3);
      assert(q.options.includes(q.target), 'target missing');
      assertEqual(new Set(q.options).size, 3);
    }
  }
});

test('3 introduced without newLetter still gives 2 options', () => {
  const st = withIntroduced(['A', 'M', 'E']);
  const r = buildRound(st, seeded(3));
  assertEqual(r.newLetter, null);
  for (const q of r.questions) assertEqual(q.options.length, 2);
});

test('first round on fresh state introduces A and still has 2 options', () => {
  const st = newState();
  const r = buildRound(st, seeded(7));
  assertEqual(r.newLetter, 'A');
  assertEqual(st.introducedOrder.length, 0); // pure
  for (const q of r.questions) {
    assertEqual(q.target, 'A');
    assertEqual(q.options.length, 2);
    assert(q.options.includes('A'));
    assertEqual(q.options.filter((o) => o === 'A').length, 1);
  }
});

test('newLetter appears at least twice', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const r = buildRound(withIntroduced(['A', 'M']), seeded(seed));
    assert(r.newLetter, 'expected newLetter');
    assert(r.questions.filter((q) => q.target === r.newLetter).length >= 2, 'newLetter < 2 at seed ' + seed);
  }
});

test('newLetter matches nextNewLetter and 2 introduced + new gives 2 options', () => {
  const st = withIntroduced(['A', 'M']);
  const r = buildRound(st, seeded(2));
  assertEqual(r.newLetter, nextNewLetter(st));
  assertEqual(r.newLetter, 'E');
  for (const q of r.questions) assertEqual(q.options.length, 2);
});

test('same target never twice in a row with 3+ candidates', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const r = buildRound(withIntroduced(['A', 'M', 'E']), seeded(seed)); // candidates A M E
    for (let i = 1; i < 6; i++) assert(r.questions[i].target !== r.questions[i - 1].target, 'repeat at seed ' + seed);
  }
});

test('letters with more wrong answers are picked more often', () => {
  let st = withIntroduced(['A', 'M', 'E']);
  for (let i = 0; i < 5; i++) st = recordAnswer(st, 'M', { firstTry: false, correct: false }, '2026-01-01').state;
  assertEqual(nextNewLetter(st), null);
  const counts = { A: 0, M: 0, E: 0 };
  const rng = seeded(42);
  for (let i = 0; i < 1000; i++) for (const q of buildRound(st, rng).questions) counts[q.target]++;
  assert(counts.M > counts.A * 1.4, 'M ' + counts.M + ' vs A ' + counts.A);
  assert(counts.M > counts.E * 1.4, 'M ' + counts.M + ' vs E ' + counts.E);
});

test('learned letters are picked less often than in-progress ones', () => {
  let st = withIntroduced(['A', 'M', 'E']);
  st = Object.assign({}, st, { letters: Object.assign({}, st.letters, { A: Object.assign({}, st.letters.A, { learned: true }) }) });
  const counts = { A: 0, M: 0, E: 0 };
  const rng = seeded(5);
  for (let i = 0; i < 1000; i++) for (const q of buildRound(st, rng).questions) counts[q.target]++;
  assert(counts.A < counts.M * 0.6, 'A ' + counts.A + ' vs M ' + counts.M);
});

test('ignores answers after question resolved', () => {
  const c = createQuestionController({ target: 'A', options: ['A', 'M'] });
  assertEqual(c.answer('A'), 'correct');
  assertEqual(c.firstTry, true);
  assertEqual(c.answer('A'), 'ignored');
  assertEqual(c.answer('M'), 'ignored');
  assertEqual(c.firstTry, true);
});

test('wrong then correct is not first try', () => {
  const c = createQuestionController({ target: 'A', options: ['A', 'M'] });
  assertEqual(c.answer('M'), 'wrong');
  assertEqual(c.firstTry, false);
  assertEqual(c.answer('M'), 'wrong');
  assertEqual(c.answer('A'), 'correct');
  assertEqual(c.firstTry, false);
  assertEqual(c.answer('A'), 'ignored');
});

test('optionCount: 2 under 4 letters, 3 below half the alphabet, 4 from 50 %, 5 from 75 %', () => {
  const cases = [[1, 2], [3, 2], [4, 3], [15, 3], [16, 4], [23, 4], [24, 5], [31, 5]];
  for (const [n, c] of cases) assertEqual(optionCount(n), c, n + ' unlocked');
});

test('buildRound uses 4 options with 16 introduced and 5 with 24, all unique and include the target', () => {
  for (const [n, c] of [[16, 4], [24, 5]]) {
    let s = newState();
    for (const id of DEFAULT_ORDER.slice(0, n)) s = introduce(s, id);
    const r = buildRound(s);
    for (const q of r.questions) {
      assertEqual(q.options.length, c);
      assertEqual(new Set(q.options).size, c);
      assert(q.options.includes(q.target));
    }
  }
});

done();
