import { test, assert, assertEqual, done } from './harness.mjs';
import {
  PIECES, SNAP, PIECE_HINT_MS, AUTO_PLACE_HINTS, shouldAutoPlace, slotOf, snaps, isComplete, clampPiece,
} from '../src/puzzle.js';

test('slots are 2x2 in reading order', () => {
  assertEqual([0,1,2,3].map(slotOf), [{col:0,row:0},{col:1,row:0},{col:0,row:1},{col:1,row:1}]);
});
test('snaps near own slot only', () => {
  assert(snaps(3, 205, 195, 400, 400));        // slot 3 at (200,200), distance ~7
  assert(!snaps(3, 0, 0, 400, 400));
  assert(snaps(0, 70, 0, 400, 400));           // 70 ≤ 0.18*400 = 72
  assert(!snaps(0, 75, 0, 400, 400));
});
test('isComplete', () => {
  assert(isComplete([true,true,true,true]));
  assert(!isComplete([true,false,true,true]));
});
test('clampPiece keeps a piece reachable', () => {
  assertEqual(clampPiece(-50, 900, 100, 100, 1024, 768), {x: 0, y: 668});
  assertEqual(clampPiece(10, 10, 2000, 100, 1024, 768), {x: 0, y: 10});
});
test('constants match the spec', () => {
  assertEqual([PIECES, SNAP, PIECE_HINT_MS], [4, 0.18, 20000]);
});

test('a stuck puzzle places a piece after two idle hints', () => {
  assertEqual(AUTO_PLACE_HINTS, 2);
  assert(!shouldAutoPlace(0));
  assert(!shouldAutoPlace(1));
  assert(shouldAutoPlace(2));
  assert(shouldAutoPlace(5));
});

done();
