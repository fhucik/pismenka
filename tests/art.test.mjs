import { test, assert, done } from './harness.mjs';
import { UNICORN_ACC, MERMAID_ACC } from '../src/progress.js';
import { ACCESSORY_ART } from '../src/art/accessories.js';
import { unicornSVG } from '../src/art/unicorn.js';
import { mermaidSVG } from '../src/art/mermaid.js';
import { sceneSVG } from '../src/art/scenes.js';
import { bubbleSVG, candyLetterSVG, ICONS } from '../src/art/ui.js';

const isSvg = (s) => typeof s === 'string' && s.startsWith('<svg') && s.endsWith('</svg>');

test('every unicorn accessory id has art', () => {
  for (const id of UNICORN_ACC) assert(ACCESSORY_ART.unicorn[id], 'missing ' + id);
  assert(Object.keys(ACCESSORY_ART.unicorn).length === UNICORN_ACC.length, 'no extra unicorn art');
});

test('every mermaid accessory id has art', () => {
  for (const id of MERMAID_ACC) assert(ACCESSORY_ART.mermaid[id], 'missing ' + id);
  assert(Object.keys(ACCESSORY_ART.mermaid).length === MERMAID_ACC.length, 'no extra mermaid art');
});

test('characters render every stage, bare and fully dressed', () => {
  for (let s = 0; s <= 5; s++) {
    for (const worn of [[], UNICORN_ACC]) assert(isSvg(unicornSVG(s, worn)), 'unicorn stage ' + s);
    for (const worn of [[], MERMAID_ACC]) assert(isSvg(mermaidSVG(s, worn)), 'mermaid stage ' + s);
  }
});

test('worn accessories change the drawing on stages 1-5 but not on the egg', () => {
  for (let s = 1; s <= 5; s++) {
    for (const id of UNICORN_ACC) assert(unicornSVG(s, [id]) !== unicornSVG(s, []), `unicorn ${s} ${id}`);
    for (const id of MERMAID_ACC) assert(mermaidSVG(s, [id]) !== mermaidSVG(s, []), `mermaid ${s} ${id}`);
  }
  assert(unicornSVG(0, UNICORN_ACC) === unicornSVG(0, []), 'egg ignores accessories');
  assert(mermaidSVG(0, MERMAID_ACC) === mermaidSVG(0, []), 'pearl ignores accessories');
});

test('fully dressed output has no broken numbers', () => {
  assert(!/NaN|undefined/.test(unicornSVG(5, UNICORN_ACC) + mermaidSVG(5, MERMAID_ACC)), 'no NaN/undefined in output');
});

test('scenes, bubbles, letters and icons are svg strings', () => {
  for (const n of ['meadow', 'reef']) {
    const s = sceneSVG(n);
    assert(isSvg(s) && s.includes('xMidYMid slice'), n);
    assert(!s.includes('Gradient'), n + ' has no gradients');
  }
  assert(isSvg(bubbleSVG('cloud')) && isSvg(bubbleSVG('shell')), 'bubbles');
  for (const g of ['A', 'CH', 'Č', 'Ř', 'Ž', 'Ď', 'Ť', 'Ň']) assert(isSvg(candyLetterSVG(g, '#FF8FC7')) && candyLetterSVG(g).includes('>' + g + '<'), g);
  for (const k of ['play', 'album', 'wardrobe', 'back', 'star', 'speaker']) assert(isSvg(ICONS[k]), k);
});

done();
