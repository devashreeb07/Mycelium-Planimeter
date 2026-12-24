import { CONFIG } from './config.js';
import { Grid } from './grid.js';
import { BoundaryWheel } from './wheel.js';

export function createInitialState(width = 0, height = 0) {
  const grid = new Grid(CONFIG.gridSize);
  if (width > 0 && height > 0) {
    grid.resize(width, height);
  }

  const cursor = {
    col: Math.floor(grid.cols / 2),
    row: Math.floor(grid.rows / 2),
  };

  const boundaryWheel = new BoundaryWheel(Math.floor(grid.cellSize * 0.62), 8);
  const center = grid.cellToScreen(cursor.col, cursor.row);
  boundaryWheel.reset(center.x + grid.cellSize / 2, center.y + grid.cellSize / 2);

  return {
    running: false,
    time: 0,
    area: 0,
    biomass: CONFIG.initialBiomass,
    score: CONFIG.initialScore,
    grid,
    cursor,
    boundaryWheel,
    hoveredCell: null,
    nodes: [],
    statusMessage: 'Move cursor or click/drag to roll the hyphae boundary wheel.',
  };
}
