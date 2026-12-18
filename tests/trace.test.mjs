import { test, assert, assertEqual, done } from './harness.mjs';
import {
  coverage, traceDecision, TRACE_PASS, TRACE_HINT_MS, TRACE_GIVE_MS, TRACE_ATTEMPTS, GRID,
} from '../src/trace.js';

test('coverage counts template cells that are drawn', () => {
  assertEqual(coverage(new Uint8Array([1,1,1,1,0,0]), new Uint8Array([1,1,1,0,1,1])), 0.75);
});
test('coverage of an empty template is 0, never NaN', () => {
  assertEqual(coverage(new Uint8Array(4), new Uint8Array([1,1,1,1])), 0);
});
test('traceDecision: pass at 60 %, hint at 25 s, accept at 45 s', () => {
  assertEqual(traceDecision(0.6, 0), 'done');
  assertEqual(traceDecision(0.59, 24999), 'wait');
  assertEqual(traceDecision(0.59, 25000), 'hint');
  assertEqual(traceDecision(0, 45000), 'done');
});
test('constants match the spec', () => {
  assertEqual([TRACE_PASS, TRACE_HINT_MS, TRACE_GIVE_MS, TRACE_ATTEMPTS, GRID], [0.6, 25000, 45000, 3, 64]);
});

done();
