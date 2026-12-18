// Background music: a slow, gentle pentatonic loop synthesized with Web Audio on the shared context.
import { getAudioContext, onSpeech } from './audio.js';

const LEVEL = 0.05;       // normal loudness
const DUCKED = 0.02;      // while speech plays
const STEP = 0.9;         // seconds per note
const LOOKAHEAD = 1.5;    // schedule this far ahead (seconds)
const TICK = 300;         // scheduler interval (ms)

// C major pentatonic, two octaves; null is a rest. One bar of 16 steps, repeated.
const C4 = 261.63, D4 = 293.66, E4 = 329.63, G4 = 392.0, A4 = 440.0, C5 = 523.25, D5 = 587.33, E5 = 659.25;
const MELODY = [E4, null, G4, A4, G4, null, E4, D4, C4, null, D4, E4, G4, null, null, null,
  A4, null, C5, D5, C5, null, A4, G4, E4, null, G4, A4, E4, null, null, null];

let enabled = true;
let started = false;
let master = null;
let timer = null;
let nextTime = 0;
let step = 0;
let ducked = false;

function ensureMaster(c) {
  if (!master || master.context !== c) {
    master = c.createGain();
    master.gain.value = LEVEL;
    master.connect(c.destination);
  }
  return master;
}

function setLevel(c, value) {
  if (!master) return;
  master.gain.setTargetAtTime(value, c.currentTime, 0.15);
}

function playNote(c, freq, at) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(1, at + 0.06);
  g.gain.exponentialRampToValueAtTime(0.0001, at + STEP * 1.6);
  osc.connect(g);
  g.connect(master);
  osc.start(at);
  osc.stop(at + STEP * 1.6 + 0.05);
}

function tick() {
  const c = getAudioContext();
  if (!c || !master) return;
  if (nextTime < c.currentTime) nextTime = c.currentTime + 0.1;
  while (nextTime < c.currentTime + LOOKAHEAD) {
    const f = MELODY[step % MELODY.length];
    if (f) playNote(c, f, nextTime);
    step++;
    nextTime += STEP;
  }
}

function run() {
  const c = getAudioContext();
  if (timer !== null || !c || !started || !enabled || document.visibilityState === 'hidden') return;
  ensureMaster(c);
  master.gain.cancelScheduledValues(c.currentTime);
  master.gain.setValueAtTime(ducked ? DUCKED : LEVEL, c.currentTime);
  nextTime = c.currentTime + 0.1;
  tick();
  timer = setInterval(tick, TICK);
}

function halt() {
  if (timer !== null) { clearInterval(timer); timer = null; }
  const c = getAudioContext();
  if (c && master) {
    // Fade out what is already scheduled, so stopping never clicks.
    master.gain.cancelScheduledValues(c.currentTime);
    master.gain.setTargetAtTime(0.0001, c.currentTime, 0.08);
  }
}

// Call after the audio context has been unlocked by a tap.
export function start() {
  started = true;
  if (enabled) run();
}

export function stop() {
  started = false;
  halt();
}

export function setEnabled(on) {
  enabled = !!on;
  if (enabled) run(); else halt();
}

onSpeech((speaking) => {
  ducked = speaking;
  const c = getAudioContext();
  if (c && timer !== null) setLevel(c, speaking ? DUCKED : LEVEL);
});

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') halt(); else run();
  });
}
