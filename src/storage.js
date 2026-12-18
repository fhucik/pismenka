// Persistence in localStorage; anything unreadable or outdated starts fresh.
import { newState } from './progress.js';

const KEY = 'pismenka.v1';

function isValid(s) {
  return !!s && typeof s === 'object' && s.version === 1 &&
    Array.isArray(s.introducedOrder) && !!s.letters && typeof s.letters === 'object' &&
    !!s.accessories && !!s.worn && !!s.names && Array.isArray(s.knownFirst);
}

export function loadState() {
  try {
    const parsed = JSON.parse(globalThis.localStorage.getItem(KEY));
    return isValid(parsed) ? parsed : newState();
  } catch (e) {
    return newState();
  }
}

export function saveState(state) {
  try {
    globalThis.localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    // storage full or unavailable: play on without saving
  }
}
