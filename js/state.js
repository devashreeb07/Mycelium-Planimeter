import { CONFIG } from './config.js';
import { Grid } from './grid.js';

export function createInitialState(width = 0, height = 0) {
  const grid = new Grid(CONFIG.gridSize);
  if (width > 0 && height > 0) {
    grid.resize(width, height);
  }

  return {
    running: false,
    time: 0,
    area: 0,
    biomass: CONFIG.initialBiomass,
    score: CONFIG.initialScore,
    grid,
    hoveredCell: null,
    nodes: [],
    statusMessage: 'Ready — click Start to begin.',
  };
}
