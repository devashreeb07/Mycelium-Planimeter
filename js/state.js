import { CONFIG } from './config.js';
import { Grid } from './grid.js';
import { BoundaryWheel } from './wheel.js';
import { Planimeter } from './planimeter.js';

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
  const cx = center.x + grid.cellSize / 2;
  const cy = center.y + grid.cellSize / 2;
  boundaryWheel.reset(cx, cy);

  const planimeter = new Planimeter();
  planimeter.configureForGrid(grid);
  planimeter.solve(cx, cy);

  return {
    running: false,
    time: 0,
    area: 0,
    targetArea: CONFIG.defaultTargetArea,
    targetCompleted: false,
    accuracy: 0,
    resources: CONFIG.initialResources,
    biomass: CONFIG.initialBiomass,
    score: CONFIG.initialScore,
    grid,
    cursor,
    boundaryWheel,
    planimeter,
    hoveredCell: null,
    tracePath: [],
    nodes: [],
    statusMessage: `Target area: ${CONFIG.defaultTargetArea} cells. Trace a closed boundary to match it.`,
  };
}
