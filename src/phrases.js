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
  'again': 'Zkus to ještě jednou.',
  'grow': 'Hurá, rosteme!',
  'grow-unicorn': 'Hurá! Dominik vyrostl!',
  'grow-mermaid': 'Hurá! Elen vyrostla!',
  'shell-sleep': 'Pst, v mušli někdo spinká. Až se naučíš hodně písmenek, uvidíš, kdo to je!',
  'hello-mermaid': 'Podívej, v mušli se schovává mořská panna Elen!',
  'new-accessory': 'Máš nový dárek!',
  'btn-play': 'Hrát',
  'btn-album': 'Písmenka',
  'btn-wardrobe': 'Šatník',
  'btn-back': 'Zpátky',
  'btn-next': 'Dál',
  'trace': 'Obtáhni písmenko prstem.',
  'trace-hint': 'Zkus to celé obtáhnout.',
  'puzzle': 'Slož písmenko z dílků.',
});

// Praise after a correct answer; the game picks one at random, never the same twice in a row.
const PRAISE_TEXTS = [
  'Výborně!', 'Super!', 'Paráda!', 'Hurá, správně!', 'Dobrá práce!',
  'Jde ti to!', 'Pokračuj, jde ti to skvěle!', 'Skvělé!', 'Bezva!', 'Přesně tak!',
  'To je ono!', 'Ty to umíš!',
];
export const PRAISES = PRAISE_TEXTS.map((text, i) => {
  const id = 'praise-' + (i + 1);
  PHRASES[id] = text;
  return id;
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
