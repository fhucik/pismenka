import { test, assert, done } from './harness.mjs';
import { PHRASES, audioPath } from '../src/phrases.js';

const sw = readFile('sw.js');
const block = sw.slice(sw.indexOf('// <precache>'), sw.indexOf('// </precache>'));
const listed = new Set((block.match(/'\.\/[^']*'/g) || []).map((s) => s.slice(1, -1)));

test('sw.js precaches the shell', () => {
  for (const f of ['./', './index.html', './listen.html', './styles.css', './manifest.webmanifest',
    './src/app.js', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png']) {
    assert(listed.has(f), 'missing ' + f);
  }
});

test('sw.js precaches every phrase audio clip', () => {
  for (const id of Object.keys(PHRASES)) {
    assert(listed.has('./' + audioPath(id)), 'not precached: ' + audioPath(id));
  }
});

test('sw.js has a content-hash version (run tools/build-sw.sh)', () => {
  assert(/const VERSION = '[0-9a-f]{10}';/.test(block), 'VERSION not generated');
});

done();
