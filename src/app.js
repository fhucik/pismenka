// Entry point: load progress, wire the screens, start on the twinkling star.
import * as audio from './audio.js';
import { loadState, saveState } from './storage.js';
import { init, go } from './router.js';
import * as start from './screens/start.js';
import * as home from './screens/home.js';
import * as intro from './screens/intro.js';
import * as game from './screens/game.js';
import * as reward from './screens/reward.js';

let state = loadState();

const ctx = {
  get state() { return state; },
  setState(fn) {
    state = fn(state);
    saveState(state);
  },
  audio,
  go,
};

init(document.getElementById('app'), ctx, { start, home, intro, game, reward });
go('start');
