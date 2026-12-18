import { test, assert, assertEqual, done } from './harness.mjs';
import {
  coverage, traceDecision, TRACE_PASS, TRACE_HINT_MS, TRACE_GIVE_MS, TRACE_ATTEMPTS, GRID, TRACE_SETTLE_MS,
} from '../src/trace.js';

test('coverage counts template cells that are drawn', () => {
  assertEqual(coverage(new Uint8Array([1,1,1,1,0,0]), new Uint8Array([1,1,1,0,1,1])), 0.75);
});
test('coverage of an empty template is 0, never NaN', () => {
  assertEqual(coverage(new Uint8Array(4), new Uint8Array([1,1,1,1])), 0);
});
test('traceDecision: never ends while the finger is down or right after it lifts (bug: closed mid-letter)', () => {
  assertEqual(traceDecision(1, 5000, 0, true), 'wait');
  assertEqual(traceDecision(1, 5000, 1499, false), 'wait');
  assertEqual(traceDecision(1, 200000, 1000, false), 'hint');
});
test('traceDecision: pass at 75 % after 1.5 s without a touch, hint at 40 s, accept at 90 s', () => {
  assertEqual(traceDecision(0.75, 5000, 1500, false), 'done');
  assertEqual(traceDecision(0.74, 5000, 1500, false), 'wait');
  assertEqual(traceDecision(0.6, 39999, 5000, false), 'wait');
  assertEqual(traceDecision(0.6, 40000, 5000, false), 'hint');
  assertEqual(traceDecision(0, 90000, 1500, false), 'done');
  assertEqual(traceDecision(0, 90000, 0, true), 'hint');
});
test('constants', () => {
  assertEqual([TRACE_PASS, TRACE_HINT_MS, TRACE_GIVE_MS, TRACE_SETTLE_MS, TRACE_ATTEMPTS, GRID], [0.75, 40000, 90000, 1500, 3, 64]);
});

done();
