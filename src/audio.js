// Web Audio playback of pre-generated speech plus synthesized sound effects.
import { PHRASES, audioPath } from './phrases.js';

let ctx = null;
let current = null; // currently playing speech source
let listening = false;
let seq = 0; // latest play() request; older ones must not start
const overrides = {};
const buffers = {}; // id -> Promise<AudioBuffer>

let speechListener = null; // music ducks while speech plays

// The one shared AudioContext (null before a gesture created it or without Web Audio).
export function getAudioContext() {
  return getContext();
}

// fn(true) when a speech clip starts, fn(false) when it ends.
export function onSpeech(fn) {
  speechListener = fn;
}

function getContext() {
  if (ctx) return ctx;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function resumeIfNeeded() {
  if (ctx && ctx.state !== 'running' && typeof ctx.resume === 'function') {
    return Promise.resolve(ctx.resume()).catch(() => {});
  }
  return Promise.resolve();
}

function listenForVisibility() {
  if (listening || typeof document === 'undefined' || !document.addEventListener) return;
  listening = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') resumeIfNeeded();
  });
}

// Call from a user gesture: creates/resumes the context and plays a silent buffer (iOS unlock).
export function unlock() {
  const c = getContext();
  if (!c) return Promise.resolve();
  listenForVisibility();
  const p = resumeIfNeeded();
  try {
    const src = c.createBufferSource();
    src.buffer = c.createBuffer(1, 1, 22050);
    src.connect(c.destination);
    src.start(0);
  } catch (e) { /* ignore */ }
  return p;
}

export function setOverride(id, url) {
  if (url) overrides[id] = url; else delete overrides[id];
  delete buffers[id];
}

function decode(c, data) {
  return new Promise((resolve, reject) => {
    const p = c.decodeAudioData(data, resolve, reject); // callback form for older Safari
    if (p && p.then) p.then(resolve, reject);
  });
}

function load(id) {
  if (!buffers[id]) {
    const url = overrides[id] || audioPath(id);
    buffers[id] = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.arrayBuffer();
      })
      .then((data) => decode(getContext(), data))
      .catch((e) => { delete buffers[id]; throw e; });
  }
  return buffers[id];
}

export function stop() {
  if (current) {
    const s = current;
    current = null;
    try { s.stop(); } catch (e) { /* already stopped */ }
    if (speechListener) speechListener(false);
  }
}

export function play(id) {
  if (!PHRASES[id] && !overrides[id]) {
    console.warn('audio: unknown id ' + id);
    return Promise.resolve();
  }
  const c = getContext();
  if (!c) return Promise.resolve();
  const my = ++seq;
  stop();
  return load(id).then((buffer) => {
    if (my !== seq) return undefined; // superseded by a newer play() while loading
    return resumeIfNeeded().then(() => {
      if (my !== seq) return undefined;
      return new Promise((resolve) => {
        const src = c.createBufferSource();
        let timer = null;
        const finish = () => {
          if (timer !== null) { clearTimeout(timer); timer = null; }
          if (current === src) {
            current = null;
            if (speechListener) speechListener(false);
          }
          resolve();
        };
        src.buffer = buffer;
        src.connect(c.destination);
        src.onended = finish;
        current = src;
        src.start(0);
        if (speechListener) speechListener(true);
        // Safety net: a suspended context never fires onended.
        timer = setTimeout(finish, ((buffer.duration || 0) + 0.5) * 1000);
      });
    });
  }).catch((e) => {
    console.warn('audio: cannot play ' + id + ': ' + (e && e.message ? e.message : e));
  });
}

const SFX = {
  pop: [[520, 0, 0.09, 'sine']],
  sparkle: [[1047, 0, 0.12, 'triangle'], [1319, 0.08, 0.12, 'triangle'], [1568, 0.16, 0.12, 'triangle'], [2093, 0.24, 0.2, 'triangle']],
  fanfare: [[523, 0, 0.16, 'triangle'], [659, 0.16, 0.16, 'triangle'], [784, 0.32, 0.16, 'triangle'], [1047, 0.48, 0.45, 'triangle']],
};

export function sfx(name) {
  const c = getContext();
  const notes = SFX[name];
  if (!c || !notes) return;
  resumeIfNeeded();
  const t0 = c.currentTime;
  for (const [freq, at, dur, type] of notes) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0 + at);
    gain.gain.exponentialRampToValueAtTime(0.25, t0 + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0 + at);
    osc.stop(t0 + at + dur + 0.05);
  }
}
