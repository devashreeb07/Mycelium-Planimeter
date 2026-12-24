import { CONFIG } from './config.js';
import { Grid } from './grid.js';

export function createInitialState(width = 0, height = 0) {
  const grid = new Grid(CONFIG.gridSize);
  if (width > 0 && height > 0) {
    grid.resize(width, height);
  }

  const cursor = {
    col: Math.floor(grid.cols / 2),
    row: Math.floor(grid.rows / 2),
  };

  return {
    running: false,
    time: 0,
    area: 0,
    biomass: CONFIG.initialBiomass,
    score: CONFIG.initialScore,
    grid,
    cursor,
    hoveredCell: null,
    nodes: [],
    statusMessage: 'Use WASD/Arrows + Space or Click/Drag to trace boundaries.',
  };
}
