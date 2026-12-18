// Run with: jsc -m tools/phrases-list.mjs  -> prints "filename<TAB>text" (filename = audioPath(id) without "audio/").
import { PHRASES, audioPath } from '../src/phrases.js';

for (const id of Object.keys(PHRASES)) {
  print(audioPath(id).replace(/^audio\//, '') + '\t' + PHRASES[id]);
}
