// Entry point: load progress, wire the screens, start on the twinkling star.
import * as audio from './audio.js';
import { loadState, saveState } from './storage.js';
import { init, go } from './router.js';
import * as start from './screens/start.js';
import * as home from './screens/home.js';
import * as intro from './screens/intro.js';
import * as trace from './screens/trace.js';
import * as puzzle from './screens/puzzle.js';
import * as game from './screens/game.js';
import * as reward from './screens/reward.js';
import * as wardrobe from './screens/wardrobe.js';
import * as album from './screens/album.js';
import * as parent from './screens/parent.js';
import * as music from './music.js';

let state = loadState();

const ctx = {
  get state() { return state; },
  setState(fn) {
    state = fn(state);
    saveState(state);
  },
  audio,
  music,
  go,
};

init(document.getElementById('app'), ctx, { start, home, intro, trace, puzzle, game, reward, wardrobe, album, parent });
music.setEnabled(state.music);
go('start');

// Offline support: only over http(s) (not file://) and where service workers exist.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
