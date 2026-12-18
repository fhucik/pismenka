// All spoken phrases (Czech voice Zuzana, pre-generated to audio/*.m4a).
import { LETTERS } from './letters.js';

export const PHRASES = {};

for (const l of LETTERS) {
  PHRASES['sound-' + l.id] = l.soundText;
  PHRASES['word-' + l.id] = l.soundText + '… jako ' + l.word.toLowerCase();
}

Object.assign(PHRASES, {
  'find': 'Kde je…',
  'tap-star': 'Ťukni na hvězdičku!',
  'praise-1': 'Výborně!',
  'praise-2': 'Super!',
  'praise-3': 'Jsi šikulka!',
  'praise-4': 'Paráda!',
  'praise-5': 'Hurá, správně!',
  'again': 'Zkus to ještě jednou.',
  'grow': 'Hurá, rosteme!',
  'grow-unicorn': 'Hurá! Dominik vyrostl!',
  'grow-mermaid': 'Hurá! Elen vyrostla!',
  'hello-mermaid': 'Podívej, v mušli se schovává mořská panna Elen!',
  'new-accessory': 'Máš nový dárek!',
  'btn-play': 'Hrát',
  'btn-album': 'Písmenka',
  'btn-wardrobe': 'Šatník',
  'btn-back': 'Zpátky',
  'btn-next': 'Dál',
});

// ASCII-only file names: every non-ASCII char becomes "u" + lowercase hex code point.
export function audioPath(id) {
  let name = '';
  for (const ch of id) {
    const cp = ch.codePointAt(0);
    name += cp < 128 ? ch : 'u' + cp.toString(16);
  }
  return 'audio/' + name + '.m4a';
}
