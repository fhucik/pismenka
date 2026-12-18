// Run with: jsc -m tools/phrases-list.mjs  -> prints "filename<TAB>text". Filenames are the decoded form of audioPath(id) (servers decode %XX in URLs).
import { PHRASES } from '../src/phrases.js';

for (const id of Object.keys(PHRASES)) {
  print(id + '.m4a' + '\t' + PHRASES[id]);
}
