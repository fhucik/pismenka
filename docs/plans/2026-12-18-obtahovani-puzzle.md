# Obtahování a puzzle – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** When a new letter is introduced, the child traces it 3× with a finger over a faint template, then assembles it from 4 puzzle pieces, and only then plays the finding round.

**Architecture:** Two new screens (`trace`, `puzzle`) inserted into the existing router chain intro → trace → puzzle → game. Decision logic (coverage, timers, snapping, clamping) lives in pure modules tested with jsc. The screens use canvas (tracing) and pointer-dragged DOM pieces (puzzle).

**Tech Stack:** Plain HTML + ES modules, no build, no dependencies. Tests run with macOS JavaScriptCore via `./tools/test.sh` (node is not installed). Audio is generated with `say -v Zuzana` via `./tools/gen-audio.sh`.

**Spec:** `docs/2026-12-18-obtahovani-puzzle-design.md` (parent design: `docs/2026-12-18-pismenka-design.md`)

## Global Constraints

- No dependencies, no build step, no framework. Native ES modules only. Every new `src/**/*.js` file is picked up by `./tools/build-sw.sh`, which must be re-run after adding or changing any src/audio file.
- Tests: `tests/*.test.mjs` using `tests/harness.mjs` (`test`, `assert`, `assertEqual`, `done()`), run with `./tools/test.sh`. Pure modules must not touch DOM or canvas.
- Child-facing behaviour: you cannot lose. There is no "wrong" feedback and no dead end. Every screen ends on its own (time fallbacks).
- Obtahování: free drawing, no stroke order/direction. **Pass at ≥ 60 % coverage** of the template. Hint after **25 s**, accept anyway after **45 s**, both counted from the attempt's first touch. **3 attempts** in a row. Each pass = 1 star. A **Smazat** button clears the drawing.
- Puzzle: the letter is cut into **4 pieces (2×2 quadrants)**. A piece dropped near its own slot snaps, anywhere else it stays where dropped. Finished = 1 star, then the letter's `word-<id>` phrase plays. An untouched piece wiggles after **20 s** of no touching.
- New phrases (Czech, exact text): `trace` = "Obtáhni písmenko prstem.", `trace-hint` = "Zkus to celé obtáhnout.", `puzzle` = "Slož písmenko z dílků."
- Learning model unchanged: trace/puzzle never touch `letters[*]` (learned, firstTryCorrect, accessories). They only add stars.
- Respect `prefers-reduced-motion` (use `reducedMotion()` from `src/screens/common.js`). No shaking or flying when it is on. Use a static highlight instead.
- Must work by finger on iPad. Layout checked at 1024×768 and 768×1024. Use `touch-action: none` on drawing and drag surfaces.
- Visual language: reuse `candyLetterSVG`, `LOOK[character].color`, `sceneLayer`, `characterSVG`, `jarElement`/`flyStar`/`setJarCount`, `iconButton`, CSS tokens in `styles.css`. Plum ink `#4A3B6B` (`INK`).
- Letters are uppercase. `CH` is a two-character glyph and needs the wide layout (`candyLetterSVG` already widens for `glyph.length > 1`).

## Review Focus

1. Two fingers or a palm touching while tracing. Lines must be tracked per `pointerId`, so a second touch never draws a line jumping between fingers. Task 2 keeps a `Map` of last points per pointerId.
2. Rotating the iPad or resizing mid-trace or mid-puzzle. The drawing surface and mask must be rebuilt for the new size. The current trace attempt is cleared, not scored against a stale mask, and puzzle pieces are re-laid out. Task 2 and Task 3 each handle `resize`.
3. A finger lifted outside the canvas, or a piece dragged off-screen. Use `setPointerCapture` and keep pieces grabbable, so a piece can never end up unreachable. Task 1 `clampPiece`, tested.
4. A template that rasterises to almost nothing (font fallback on some device) must not trap the child. `coverage()` returns 0 for an empty template and the 45 s fallback still passes the attempt. Task 1 tests the empty template plus the timer.
5. Leaving mid-flow (the app is backgrounded or the next screen loads): timers and audio stop. Each screen returns a cleanup that ends its `lifetime()` and clears intervals. The trace attempt timer must not fire after the screen is gone.

---

### Task 1: Pure logic – trace decisions, puzzle snapping, stars

**Files:**
- Create: `src/trace.js`, `src/puzzle.js`
- Modify: `src/progress.js` (add `addStars`)
- Test: `tests/trace.test.mjs`, `tests/puzzle.test.mjs`, `tests/progress.test.mjs` (append)

**Interfaces:**
- Produces (`src/trace.js`):
  - `TRACE_PASS = 0.6`, `TRACE_HINT_MS = 25000`, `TRACE_GIVE_MS = 45000`, `TRACE_ATTEMPTS = 3`, `GRID = 64`
  - `coverage(template: Uint8Array, drawn: Uint8Array) -> number`: the fraction (0–1) of non-zero template cells whose drawn cell is non-zero. Returns 0 when the template has no non-zero cell. The arrays have equal length.
  - `traceDecision(cov: number, elapsedMs: number) -> 'done' | 'hint' | 'wait'`: `'done'` if cov ≥ TRACE_PASS or elapsedMs ≥ TRACE_GIVE_MS. Else `'hint'` if elapsedMs ≥ TRACE_HINT_MS. Else `'wait'`.
- Produces (`src/puzzle.js`):
  - `PIECES = 4`, `SNAP = 0.18`, `PIECE_HINT_MS = 20000`
  - `slotOf(i: 0..3) -> {col, row}`: 0 = top-left, 1 = top-right, 2 = bottom-left, 3 = bottom-right.
  - `snaps(i, x, y, boardW, boardH) -> boolean`: x and y are the piece's top-left relative to the board's top-left, in px. True when the distance to the slot's top-left (`col*boardW/2`, `row*boardH/2`) ≤ `SNAP * Math.min(boardW, boardH)`.
  - `isComplete(placed: boolean[]) -> boolean`
  - `clampPiece(x, y, w, h, areaW, areaH) -> {x, y}`: keeps the piece fully inside the area (0 ≤ x ≤ areaW−w, same for y). If the piece is bigger than the area, x = 0 (y = 0).
- Produces (`src/progress.js`): `addStars(state, n: number) -> state`. Returns a new state with `stars + max(0, n|0)` and does not mutate.

- [ ] **Step 1: Write the failing tests**

`tests/trace.test.mjs`:
```js
test('coverage counts template cells that are drawn', () => {
  assertEqual(coverage(new Uint8Array([1,1,1,1,0,0]), new Uint8Array([1,1,1,0,1,1])), 0.75);
});
test('coverage of an empty template is 0, never NaN', () => {
  assertEqual(coverage(new Uint8Array(4), new Uint8Array([1,1,1,1])), 0);
});
test('traceDecision: pass at 60 %, hint at 25 s, accept at 45 s', () => {
  assertEqual(traceDecision(0.6, 0), 'done');
  assertEqual(traceDecision(0.59, 24999), 'wait');
  assertEqual(traceDecision(0.59, 25000), 'hint');
  assertEqual(traceDecision(0, 45000), 'done');
});
test('constants match the spec', () => {
  assertEqual([TRACE_PASS, TRACE_HINT_MS, TRACE_GIVE_MS, TRACE_ATTEMPTS], [0.6, 25000, 45000, 3]);
});
```
`tests/puzzle.test.mjs`:
```js
test('slots are 2x2 in reading order', () => {
  assertEqual([0,1,2,3].map(slotOf), [{col:0,row:0},{col:1,row:0},{col:0,row:1},{col:1,row:1}]);
});
test('snaps near own slot only', () => {
  assert(snaps(3, 205, 195, 400, 400));        // slot 3 at (200,200), distance ~7
  assert(!snaps(3, 0, 0, 400, 400));
  assert(snaps(0, 70, 0, 400, 400));           // 70 ≤ 0.18*400 = 72
  assert(!snaps(0, 75, 0, 400, 400));
});
test('isComplete', () => {
  assert(isComplete([true,true,true,true]));
  assert(!isComplete([true,false,true,true]));
});
test('clampPiece keeps a piece reachable', () => {
  assertEqual(clampPiece(-50, 900, 100, 100, 1024, 768), {x: 0, y: 668});
  assertEqual(clampPiece(10, 10, 2000, 100, 1024, 768), {x: 0, y: 10});
});
```
Append to `tests/progress.test.mjs`:
```js
test('addStars adds stars without touching letters and without mutating', () => {
  const s0 = newState();
  const before = JSON.stringify(s0);
  const s1 = addStars(s0, 2);
  assertEqual(s1.stars, 2);
  assertEqual(JSON.stringify(s1.letters), JSON.stringify(s0.letters));
  assertEqual(JSON.stringify(s0), before);
  assertEqual(addStars(s1, -3).stars, 2);
});
```

- [ ] **Step 2: Run `./tools/test.sh`.** Expected: the new files fail with missing exports.
- [ ] **Step 3: Implement** `src/trace.js`, `src/puzzle.js`, and `addStars` in `src/progress.js` with the signatures above.
- [ ] **Step 4: Run `./tools/test.sh`.** Expected: every file PASS.
- [ ] **Step 5: Commit** `feat: logika obtahování a puzzle`

### Task 2: Trace screen (+ phrases, wiring intro → trace → game)

**Files:**
- Create: `src/screens/trace.js`
- Modify: `src/phrases.js` (3 phrases from Global Constraints), `src/art/ui.js` (add `ICONS.erase`: an `iconDisc` with a simple eraser/sponge glyph in the existing icon style), `src/app.js` (register `trace`), `src/screens/game.js` (`startRound`: intro's `next` goes to `trace`, and trace's `next` goes to `game` with `play`), `styles.css` (trace layout), `audio/*` (via `./tools/gen-audio.sh`), `sw.js` (via `./tools/build-sw.sh`)
- Test: `tests/audio.test.mjs` (add the 3 ids to the required-phrases test)

**Interfaces:**
- Consumes: `coverage`, `traceDecision`, `TRACE_ATTEMPTS`, `GRID` (Task 1). `addStars` (Task 1). From common.js: `el`, `iconButton`, `sceneLayer`, `characterSVG`, `lifetime`, `jarElement`, `setJarCount`, `flyStar`, `reducedMotion`, `LOOK`. `PRAISES` from phrases.js.
- Produces: screen `trace` with `render(root, ctx, params)`, where params = `{ letter: id, character: 'unicorn'|'mermaid', next: () => void }`. It returns a cleanup.

Behaviour (spec "Obtahování"):
- Layout: scene, friend at the edge (like `.game-friend`), jar top-right, 3 empty star slots top-centre (filled one per pass), Smazat button (`ICONS.erase`, aria-label "Smazat") top-left area but **not** in the top-left 100×100 corner. The board is centred and as large as fits (wide for `CH`).
- The template is drawn on a canvas from one function used both for the visible template and the hidden mask, so the geometry is identical. It uses the same font stack as `candyLetterSVG` (`ui-rounded, 'SF Pro Rounded', system-ui, sans-serif`, weight 900), the glyph scaled to the board. Visible: fill `LOOK[ch].color` at ~25 % opacity plus a dashed outline in INK at ~40 %.
- Mask: render the glyph into an offscreen canvas of `GRID×GRID` cells with the board's aspect ratio (cells = GRID across the longer side). Template cell = alpha > 0.
- Drawing: pointer events on the drawing canvas with `setPointerCapture` and a per-pointerId last point (Review Focus 1). Round caps and joins, colour `LOOK[ch].color`, line width ≈ 12 % of the board's shorter side. The drawn mask is computed by sampling the drawing canvas on the same grid.
- Every pointerup, plus a 1 s interval, calls `traceDecision(coverage(...), now − firstTouchOfAttempt)`. The timer starts at the first touch of each attempt. Before the first touch, elapsed counts as 0.
  - `'hint'`: say `trace-hint` once per attempt.
  - `'done'`: lock input, `ctx.setState(s => addStars(s, 1))`, flyStar into the jar, fill the next star slot, play sparkle and a random praise (different from the previous one), then clear the drawing. After `TRACE_ATTEMPTS` passes, call `params.next()` once.
- On start, say `trace`. Smazat clears the current drawing but not the attempt timer.
- `resize`/orientation: rebuild the canvases and mask, and clear the current attempt's drawing (Review Focus 2).
- The cleanup ends the lifetime, clears the interval and removes the resize listener (Review Focus 5).

- [ ] **Step 1: Add the 3 phrase ids to the required list in `tests/audio.test.mjs`.** Run `./tools/test.sh` and expect a FAIL for the missing phrases.
- [ ] **Step 2: Add the phrases. Run `./tools/gen-audio.sh`.** Expected: lines for `audio/trace.m4a`, `audio/trace-hint.m4a`, `audio/puzzle.m4a`.
- [ ] **Step 3: Implement the trace screen, ICONS.erase, the CSS, and the wiring in app.js and game.js** (intro → trace → game for now).
- [ ] **Step 4: Run `./tools/build-sw.sh`, then `./tools/test.sh`.** Expected: all PASS.
- [ ] **Step 5: Visual check.** Serve with `python3 -m http.server 8765` from the repo root (stop it afterwards). Open it in the browser at 1024×768 and 768×1024. Start a fresh state (clear the `pismenka.v1` localStorage key) and tap Začít → Hrát → Dál on the intro. Take screenshots of the trace screen for `A`. Set state so the next letter is `CH` (e.g. `knownFirst: ['CH']` in a fresh state) and screenshot it. Simulate drawing with pointer events (or JS-dispatched PointerEvents) to confirm that a pass fills a star slot and that 3 passes move on to the game. Save the screenshots to the scratch/report location named by the controller.
- [ ] **Step 6: Commit** `feat: obtahování nového písmene`

### Task 3: Puzzle screen (+ wiring trace → puzzle → game)

**Files:**
- Create: `src/screens/puzzle.js`
- Modify: `src/app.js` (register `puzzle`), `src/screens/game.js` (the trace `next` goes to `puzzle`, and the puzzle `next` goes to `game`), `styles.css`, `sw.js` (via build-sw)

**Interfaces:**
- Consumes: `PIECES`, `slotOf`, `snaps`, `isComplete`, `clampPiece`, `PIECE_HINT_MS` (Task 1). `addStars` (Task 1). The same common.js helpers as Task 2, plus `candyLetterSVG`.
- Produces: screen `puzzle`, with params `{ letter, character, next }` like trace.

Behaviour (spec "Puzzle"):
- Board centred: the faint template (the same look as trace; reusing its drawing function is fine if exported from trace.js as `drawTemplate(ctx2d, glyph, w, h, color)`) with a subtle 2×2 grid line.
- Each piece shows `candyLetterSVG(glyph, LOOK[ch].color)` at board size, inside an `overflow:hidden` box of board/2 × board/2 offset so only its quadrant is visible. Pieces are absolutely positioned in a full-screen layer, start scattered around the board with a slight random rotation (−12°..12°), never overlapping the board or the friend, and clamped with `clampPiece`. Landscape: 2 left and 2 right of the board. Portrait: a row below the board. The implementer picks exact positions and checks them visually.
- Drag: pointer events with `setPointerCapture`, the piece follows the finger at rotation 0 while dragged, then on drop `clampPiece`. If `snaps(...)`, move it to the slot exactly, mark it placed and non-draggable, play sfx `pop`. Otherwise it stays.
- Start: say `puzzle`. When complete: a glow on the board (static if reduced motion), `addStars(1)` with flyStar, say `word-<id>`, then `params.next()` once.
- Idle hint: after `PIECE_HINT_MS` with no pointerdown on any piece, one unplaced piece wiggles (reduced motion: a highlight outline). The timer resets on every pointerdown.
- `resize`: re-lay out the board, and placed pieces stay in their slots; unplaced pieces are re-clamped.
- The cleanup ends the lifetime and clears timers and listeners.

- [ ] **Step 1: Implement the puzzle screen, the CSS and the wiring.**
- [ ] **Step 2: Run `./tools/build-sw.sh`, then `./tools/test.sh`.** Expected: all PASS.
- [ ] **Step 3: Visual check** at 1024×768 and 768×1024, for `A` and `CH`. Drag pieces with dispatched pointer events. Confirm that a near drop snaps, a far drop stays, a drop off-screen is clamped, completion goes on to the game, and the round's reward later counts the trace and puzzle stars. Take screenshots: the start, half-done, and done.
- [ ] **Step 4: Commit** `feat: puzzle nového písmene`

### Task 4: Design note + final check

**Files:**
- Modify: `docs/2026-12-18-pismenka-design.md` (append one line under "Změny po prvním hraní": "Nové písmeno: úvod → obtahování 3× → puzzle ze 4 dílků → hledání (viz 2026-12-18-obtahovani-puzzle-design.md).")

- [ ] **Step 1: Append the line. Run `./tools/build-sw.sh` and `./tools/test.sh`.** Expected: all PASS, and sw.js is unchanged if nothing else changed.
- [ ] **Step 2: Commit** `docs: průběh nového písmene`
