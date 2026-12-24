import { CONFIG } from './config.js';
import { Grid } from './grid.js';
import { BoundaryWheel } from './wheel.js';
import { Planimeter } from './planimeter.js';
import { getLevelConfig } from './levels.js';

export function createInitialState(width = 0, height = 0, levelNumber = 1) {
  const cellSize = levelNumber >= 5 ? 28 : levelNumber >= 3 ? 32 : CONFIG.gridSize;
  const grid = new Grid(cellSize);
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

  const secondaryWheels = [];
  if (levelNumber >= 3) {
    const mirrorWheel = new BoundaryWheel(Math.floor(grid.cellSize * 0.5), 6);
    mirrorWheel.reset(cx, cy);
    secondaryWheels.push(mirrorWheel);
  }

  const planimeter = new Planimeter();
  planimeter.configureForGrid(grid);
  planimeter.solve(cx, cy);

  const level = getLevelConfig(levelNumber, grid);
  if (level.dormantCells) {
    for (const d of level.dormantCells) {
      grid.setCell(d.col, d.row, 3);
    }
  }
  if (level.barriers) {
    const barrierMap = { red: 4, amber: 5, cyan: 6 };
    for (const b of level.barriers) {
      const code = barrierMap[b.color];
      if (code) grid.setCell(b.col, b.row, code);
    }
  }
  if (level.restrictedCells) {
    for (const rc of level.restrictedCells) {
      grid.setCell(rc.col, rc.row, 7);
    }
  }
  const movingSpores = (level.movingSpores || []).map((s) => ({ ...s }));
  for (const s of movingSpores) {
    if (grid.inBounds(s.col, s.row)) {
      grid.setCell(s.col, s.row, 3);
    }
  }

  return {
    running: false,
    time: 0,
    level: level.number,
    levelName: level.name,
    theme: level.theme || 'tutorial',
    levelComplete: false,
    barrierPhase: 0,
    barrierTimer: 0,
    movingSpores,
    sporeTimer: 0,
    tempGates: level.tempGates || [],
    blueprint: level.blueprint,
    hyphaeLinks: level.hyphaeLinks || [],
    area: 0,
    targetArea: level.targetArea,
    targetCompleted: false,
    accuracy: 0,
    resources: level.initialResources,
    energy: CONFIG.maxEnergy,
    biomass: CONFIG.initialBiomass,
    score: CONFIG.initialScore,
    grid,
    cursor,
    boundaryWheel,
    secondaryWheels,
    planimeter,
    hoveredCell: null,
    tracePath: [],
    tutorial: {
      moved: false,
      rolled: false,
      traced: false,
      aligned: false,
      exactMatch: false,
    },
    nodes: [],
    statusMessage: level.hint,
  };
}
