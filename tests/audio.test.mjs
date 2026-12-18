import { test, assert, assertEqual, done } from './harness.mjs';
import { LETTERS } from '../src/letters.js';
import { PHRASES, audioPath } from '../src/phrases.js';
import * as audio from '../src/audio.js';

test('every letter has sound-X and word-X', () => {
  for (const l of LETTERS) {
    assert(PHRASES['sound-' + l.id], 'sound-' + l.id);
    assert(PHRASES['word-' + l.id], 'word-' + l.id);
  }
});

test('has all instruction, praise and growth phrases', () => {
  const ids = ['find', 'tap-star', 'praise-1', 'praise-2', 'praise-3', 'praise-4', 'praise-5',
    'again', 'grow', 'grow-unicorn', 'grow-mermaid', 'hello-mermaid', 'new-accessory'];
  for (const id of ids) assert(PHRASES[id], id);
});

test('audioPath encodes ids', () => {
  assertEqual(audioPath('sound-A'), 'audio/sound-A.m4a');
  assertEqual(audioPath('sound-Č'), 'audio/sound-' + encodeURIComponent('Č') + '.m4a');
});

let unknownDone = false;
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
test('resumes after visibilitychange', () => {
  const ctx = {
    state: 'suspended',
    currentTime: 0,
    destination: {},
    resume() { resumeCalls++; return Promise.resolve(); },
    createBuffer() { return {}; },
    createBufferSource() { return { connect() {}, start() {}, stop() {} }; },
  };
  globalThis.AudioContext = function () { return ctx; };
  globalThis.document = {
    visibilityState: 'hidden',
    addEventListener(type, fn) { if (type === 'visibilitychange') listener = fn; },
  };
  audio.unlock();
  assert(listener, 'listener registered');
  const afterUnlock = resumeCalls;
  listener();
  assertEqual(resumeCalls, afterUnlock, 'hidden: no resume');
  document.visibilityState = 'visible';
  listener();
  assertEqual(resumeCalls, afterUnlock + 1, 'visible: resume');
});

done();
