import { CELL_STATE } from './grid.js';

/**
 * Finds all empty cells completely enclosed by BOUNDARY (or CLAIMED) cells
 * using an exterior BFS flood fill from the grid edges, then marks them CLAIMED.
 * Returns the number of newly claimed cells.
 */
export function encloseTerritory(grid) {
  const { rows, cols } = grid;
  if (rows === 0 || cols === 0) return 0;

  const visited = Array.from({ length: rows }, () => new Uint8Array(cols));
  const queue = [];

  const pushIfEmpty = (c, r) => {
    if (!grid.inBounds(c, r) || visited[r][c]) return;
    if (grid.cells[r][c] !== CELL_STATE.EMPTY) return;
    visited[r][c] = 1;
    queue.push([c, r]);
  };

  // Seed flood fill from all 4 outer edges
  for (let c = 0; c < cols; c++) {
    pushIfEmpty(c, 0);
    pushIfEmpty(c, rows - 1);
  }
  for (let r = 0; r < rows; r++) {
    pushIfEmpty(0, r);
    pushIfEmpty(cols - 1, r);
  }

  let head = 0;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  while (head < queue.length) {
    const [c, r] = queue[head++];
    for (const [dc, dr] of dirs) {
      pushIfEmpty(c + dc, r + dr);
    }
  }

  let newlyClaimed = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid.cells[r][c] === CELL_STATE.EMPTY && !visited[r][c]) {
        grid.cells[r][c] = CELL_STATE.CLAIMED;
        newlyClaimed++;
      }
    }
  }

  return newlyClaimed;
}

export function calculateMetrics(grid) {
  let claimed = 0;
  let boundary = 0;

  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      const cell = grid.cells[r][c];
      if (cell === CELL_STATE.CLAIMED) claimed++;
      else if (cell === CELL_STATE.BOUNDARY) boundary++;
    }
  }

  return {
    area: claimed,
    biomass: claimed * 2 + boundary,
    score: claimed * 10 + boundary,
  };
}

export function compareWithTarget(area, targetArea) {
  const safeTarget = Math.max(1, targetArea);
  const delta = area - safeTarget;
  const accuracy = Math.max(0, Math.round((1 - Math.abs(delta) / safeTarget) * 100));

  let status = 'under';
  if (delta === 0) status = 'match';
  else if (delta > 0) status = 'over';

  return {
    area,
    target: safeTarget,
    delta,
    accuracy,
    status,
  };
}
