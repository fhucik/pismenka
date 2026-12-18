import { test, assert, assertEqual, done } from './harness.mjs';
import { LETTERS } from '../src/letters.js';
import { PHRASES, PRAISES, audioPath } from '../src/phrases.js';
import * as audio from '../src/audio.js';

test('every letter has sound-X and word-X', () => {
  for (const l of LETTERS) {
    assert(PHRASES['sound-' + l.id], 'sound-' + l.id);
    assert(PHRASES['word-' + l.id], 'word-' + l.id);
  }
});

test('has all instruction, praise and growth phrases', () => {
  const ids = ['find', 'tap-star', 
    'again', 'grow', 'grow-unicorn', 'grow-mermaid', 'hello-mermaid', 'new-accessory',
    'trace', 'trace-hint', 'puzzle'];
  for (const id of ids) assert(PHRASES[id], id);
});

test('audioPath is ASCII-only and unique', () => {
  assertEqual(audioPath('sound-A'), 'audio/sound-A.m4a');
  assertEqual(audioPath('sound-Č'), 'audio/sound-u10c.m4a');
  assertEqual(audioPath('word-CH'), 'audio/word-CH.m4a');
  const seen = {};
  for (const id of Object.keys(PHRASES)) {
    const p = audioPath(id);
    assert(/^audio\/[A-Za-z0-9._-]+\.m4a$/.test(p), p);
    assert(!seen[p], 'duplicate ' + p);
    seen[p] = true;
  }
});

test('play of unknown id resolves without throwing', () => {
  const warns = [];
  const oldWarn = console.warn;
  console.warn = (m) => warns.push(m);
  audio.play('nope-xyz');
  console.warn = oldWarn;
  assertEqual(warns.length, 1);
});

let resumeCalls = 0;
let listener = null;
const ctx = {
  state: 'suspended',
  currentTime: 0,
  destination: {},
  resume() { resumeCalls++; return Promise.resolve(); },
  createBuffer() { return {}; },
  sources: [],
  createBufferSource() {
    const src = { connect() {}, start() { src.started = true; }, stop() { src.stopped = true; if (src.onended) src.onended(); } };
    ctx.sources.push(src);
    return src;
  },
  decodeAudioData(data, ok) { const b = { duration: 1, tag: data }; if (ok) ok(b); return Promise.resolve(b); },
};
globalThis.AudioContext = function () { return ctx; };
globalThis.document = {
  visibilityState: 'hidden',
  addEventListener(type, fn) { if (type === 'visibilitychange') listener = fn; },
};
audio.unlock();

test('resumes after visibilitychange', () => {
  assert(listener, 'listener registered');
  const before = resumeCalls;
  listener();
  assertEqual(resumeCalls, before, 'hidden: no resume');
  document.visibilityState = 'visible';
  listener();
  assertEqual(resumeCalls, before + 1, 'visible: resume');
});

// --- async scenarios (run before done(); results asserted in tests) ---
const tick = () => new Promise((r) => setTimeout(r, 0));
const deferred = () => { let res; const p = new Promise((r) => { res = r; }); return { p, res }; };

const gates = {};
globalThis.fetch = (url) => {
  const id = url.replace(/^audio\//, '');
  gates[id] = deferred();
  return gates[id].p.then(() => ({ ok: true, arrayBuffer: () => Promise.resolve(id) }));
};
const fakeTimers = [];
const realSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms) => { fakeTimers.push({ fn, ms }); return fakeTimers.length; };
globalThis.clearTimeout = () => {};

// Out-of-order loads: play(A), play(B); B arrives first, then A.
ctx.sources.length = 0;
let aDone = false;
let bDone = false;
const pa = audio.play('sound-A').then(() => { aDone = true; });
const pb = audio.play('sound-M').then(() => { bDone = true; });
for (let i = 0; i < 5; i++) await Promise.resolve();
gates['sound-M.m4a'].res();
for (let i = 0; i < 20; i++) await Promise.resolve();
gates['sound-A.m4a'].res();
for (let i = 0; i < 20; i++) await Promise.resolve();
await pa; // superseded play resolves without starting
const startedAfterRace = ctx.sources.filter((s) => s.started).length;
const bStoppedAfterRace = ctx.sources.some((s) => s.stopped);
const bDoneBeforeEnd = bDone;

// Timeout path: context suspended, onended never fires.
fakeTimers.length = 0;
let cDone = false;
const pc = audio.play('sound-E').then(() => { cDone = true; });
for (let i = 0; i < 5; i++) await Promise.resolve();
gates['sound-E.m4a'].res();
for (let i = 0; i < 20; i++) await Promise.resolve();
const cDoneBeforeTimer = cDone;
const timer = fakeTimers[fakeTimers.length - 1];
timer.fn();
await pc;
globalThis.setTimeout = realSetTimeout;

test('older play does not override newer one', () => {
  assertEqual(startedAfterRace, 1, 'only one clip started');
  assert(!bStoppedAfterRace, 'newer clip was not stopped');
  assert(aDone, 'superseded play resolved');
  assert(!bDoneBeforeEnd, 'newer clip still playing');
});

test('play resolves after buffer.duration + 0.5s when onended never fires', () => {
  assert(!cDoneBeforeTimer, 'pending before timer');
  assertEqual(timer.ms, 1500);
  assert(cDone, 'resolved by timeout');
});

test('praises: at least 10 different ones, each has a phrase, no "šikulka"', () => {
  assert(PRAISES.length >= 10, 'count ' + PRAISES.length);
  assertEqual(new Set(PRAISES.map((id) => PHRASES[id])).size, PRAISES.length);
  for (const id of PRAISES) {
    assert(PHRASES[id], id);
    assert(!/šikulk/i.test(PHRASES[id]), id + ' ' + PHRASES[id]);
  }
});

done();
