// Four-piece letter puzzle geometry: slots, snapping and keeping pieces on the board. Pure, no DOM.

export const PIECES = 4;
export const SNAP = 0.18;
export const PIECE_HINT_MS = 20000;
export const AUTO_PLACE_HINTS = 2; // idle hints without a snap before a piece is placed for the child

// Time fallback: the screen must end on its own, so a stuck child gets a piece placed.
export function shouldAutoPlace(idleHints) {
  return idleHints >= AUTO_PLACE_HINTS;
}

// Slot of piece i in a 2x2 board: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right.
export function slotOf(i) {
  return { col: i % 2, row: Math.floor(i / 2) };
}

// x, y: piece's top-left relative to the board's top-left, in px.
export function snaps(i, x, y, boardW, boardH) {
  const { col, row } = slotOf(i);
  const dx = x - col * (boardW / 2);
  const dy = y - row * (boardH / 2);
  return Math.hypot(dx, dy) <= SNAP * Math.min(boardW, boardH);
}

export function isComplete(placed) {
  return placed.length === PIECES && placed.every(Boolean);
}

// Keeps a piece fully inside its area; a piece larger than the area is pinned to the top-left.
export function clampPiece(x, y, w, h, areaW, areaH) {
  const maxX = areaW - w;
  const maxY = areaH - h;
  return {
    x: maxX < 0 ? 0 : Math.min(Math.max(x, 0), maxX),
    y: maxY < 0 ? 0 : Math.min(Math.max(y, 0), maxY),
  };
}
