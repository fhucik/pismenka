import { test, assertEqual, done } from './harness.mjs';
import { newState, introduce } from '../src/progress.js';
import { loadState, saveState } from '../src/storage.js';

function mockStorage(initial) {
  const data = {};
  if (initial !== undefined) data['pismenka.v1'] = initial;
  globalThis.localStorage = {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
  };
  return data;
}

test('loadState recovers from garbage', () => {
  mockStorage('{nope');
  assertEqual(loadState(), newState());
  mockStorage();
  assertEqual(loadState(), newState());
  mockStorage('null');
  assertEqual(loadState(), newState());
  mockStorage(JSON.stringify({ version: 0 }));
  assertEqual(loadState(), newState());
});

test('loadState treats state without introducedOrder as invalid', () => {
  const old = newState();
  delete old.introducedOrder;
  mockStorage(JSON.stringify(old));
  assertEqual(loadState(), newState());
});

test('loadState survives missing localStorage', () => {
  delete globalThis.localStorage;
  assertEqual(loadState(), newState());
});

test('save then load round-trips', () => {
  const data = mockStorage();
  const s = introduce(newState(), 'A');
  saveState(s);
  assertEqual('pismenka.v1' in data, true);
  assertEqual(loadState(), s);
});

done();
