export function getLevelConfig(levelNumber, grid) {
  if (levelNumber === 5) {
    const bpCols = 6;
    const bpRows = 5;
    const startCol = Math.max(3, Math.floor((grid.cols - bpCols) / 2));
    const startRow = Math.max(3, Math.floor((grid.rows - bpRows) / 2));

    const restrictedCells = [];
    const addWall = (c, r) => {
      if (grid.inBounds(c, r)) restrictedCells.push({ col: c, row: r });
    };

    // Grand sanctuary perimeter walls with multiple openings
    for (let i = -3; i <= bpCols + 2; i++) {
      if (i !== 1 && i !== bpCols - 2) addWall(startCol + i, startRow - 2);
      if (i !== 2 && i !== bpCols - 1) addWall(startCol + i, startRow + bpRows + 1);
    }
    for (let j = -1; j <= bpRows; j++) {
      if (j !== 1 && j !== bpRows - 2) addWall(startCol - 3, startRow + j);
      if (j !== 2 && j !== bpRows - 1) addWall(startCol + bpCols + 2, startRow + j);
    }

    return {
      number: 5,
      name: 'Level 5: The Final Grove',
      theme: 'final-grove',
      cellSize: 28,
      targetArea: bpCols * bpRows,
      initialResources: 88,
      blueprint: {
        col: startCol,
        row: startRow,
        cols: bpCols,
        rows: bpRows,
        label: `Final Grove (${bpCols}×${bpRows} = ${bpCols * bpRows})`,
      },
      restrictedCells,
      dormantCells: [
        { col: startCol - 2, row: startRow },
        { col: startCol + bpCols + 1, row: startRow + bpRows - 1 },
        { col: startCol + 2, row: startRow - 1 },
        { col: startCol + 3, row: startRow + bpRows },
      ],
      movingSpores: [
        {
          col: startCol - 1,
          row: startRow - 1,
          dc: 1,
          dr: 0,
          minCol: Math.max(0, startCol - 2),
          maxCol: Math.min(grid.cols - 1, startCol + bpCols + 1),
          minRow: startRow - 1,
          maxRow: startRow - 1,
        },
        {
          col: startCol + bpCols,
          row: startRow + bpRows,
          dc: -1,
          dr: 0,
          minCol: Math.max(0, startCol - 2),
          maxCol: Math.min(grid.cols - 1, startCol + bpCols + 1),
          minRow: startRow + bpRows,
          maxRow: startRow + bpRows,
        },
        {
          col: startCol - 2,
          row: startRow + 2,
          dc: 0,
          dr: 1,
          minCol: startCol - 2,
          maxCol: startCol - 2,
          minRow: Math.max(0, startRow),
          maxRow: Math.min(grid.rows - 1, startRow + bpRows - 1),
        },
      ],
      barriers: [
        { col: startCol - 3, row: startRow + 1, color: 'red' },
        { col: startCol + 1, row: startRow - 2, color: 'amber' },
        { col: startCol + bpCols + 2, row: startRow + 2, color: 'cyan' },
        { col: startCol + bpCols - 1, row: startRow + bpRows + 1, color: 'red' },
      ],
      tempGates: [
        { col: startCol + bpCols - 2, row: startRow - 2, activeOnPhase: 0 },
        { col: startCol + 2, row: startRow + bpRows + 1, activeOnPhase: 1 },
        { col: startCol - 3, row: startRow + bpRows - 2, activeOnPhase: 2 },
      ],
      hyphaeLinks: [
        { from: { col: startCol - 1, row: startRow }, to: { col: startCol + bpCols, row: startRow } },
        { from: { col: startCol - 1, row: startRow + bpRows - 1 }, to: { col: startCol + bpCols, row: startRow + bpRows - 1 } },
        { from: { col: startCol, row: startRow - 1 }, to: { col: startCol, row: startRow + bpRows } },
        { from: { col: startCol + bpCols - 1, row: startRow - 1 }, to: { col: startCol + bpCols - 1, row: startRow + bpRows } },
      ],
      hint: 'Level 5 (Final Grove): Master every mechanic to enclose the 6×5 sanctuary (30 cells).',
    };
  }

  if (levelNumber === 4) {
    const bpCols = 5;
    const bpRows = 5;
    const startCol = Math.max(3, Math.floor((grid.cols - bpCols) / 2));
    const startRow = Math.max(3, Math.floor((grid.rows - bpRows) / 2));

    const restrictedCells = [];
    const addWall = (c, r) => {
      if (grid.inBounds(c, r)) restrictedCells.push({ col: c, row: r });
    };

    // Winding fungal maze corridors framing the central chamber
    for (let i = -3; i <= bpCols + 2; i++) {
      if (i !== 2) addWall(startCol + i, startRow - 2);
      if (i !== bpCols - 2) addWall(startCol + i, startRow + bpRows + 1);
    }
    for (let j = -1; j <= bpRows; j++) {
      if (j !== 2) addWall(startCol - 3, startRow + j);
      if (j !== bpRows - 2) addWall(startCol + bpCols + 2, startRow + j);
    }

    return {
      number: 4,
      name: 'Level 4: Fungal Maze',
      theme: 'maze',
      cellSize: 32,
      targetArea: bpCols * bpRows,
      initialResources: 72,
      blueprint: {
        col: startCol,
        row: startRow,
        cols: bpCols,
        rows: bpRows,
        label: `Maze Core (${bpCols}×${bpRows} = ${bpCols * bpRows})`,
      },
      restrictedCells,
      dormantCells: [
        { col: startCol - 2, row: startRow },
        { col: startCol + bpCols + 1, row: startRow + bpRows - 1 },
        { col: startCol + 1, row: startRow - 1 },
      ],
      movingSpores: [
        {
          col: startCol - 1,
          row: startRow - 1,
          dc: 1,
          dr: 0,
          minCol: Math.max(0, startCol - 2),
          maxCol: Math.min(grid.cols - 1, startCol + bpCols + 1),
          minRow: startRow - 1,
          maxRow: startRow - 1,
        },
        {
          col: startCol + bpCols,
          row: startRow + bpRows,
          dc: -1,
          dr: 0,
          minCol: Math.max(0, startCol - 2),
          maxCol: Math.min(grid.cols - 1, startCol + bpCols + 1),
          minRow: startRow + bpRows,
          maxRow: startRow + bpRows,
        },
      ],
      barriers: [
        { col: startCol - 3, row: startRow + 2, color: 'red' },
        { col: startCol + 2, row: startRow - 2, color: 'amber' },
        { col: startCol + bpCols + 2, row: startRow + bpRows - 2, color: 'cyan' },
      ],
      tempGates: [
        { col: startCol + bpCols - 2, row: startRow + bpRows + 1, activeOnPhase: 0 },
        { col: startCol - 3, row: startRow + 1, activeOnPhase: 1 },
      ],
      hint: 'Level 4: Navigate the fungal maze corridors and enclose the 5×5 Maze Core (25 cells).',
    };
  }

  if (levelNumber === 3) {
    const bpCols = 5;
    const bpRows = 4;
    const startCol = Math.max(2, Math.floor((grid.cols - bpCols) / 2));
    const startRow = Math.max(2, Math.floor((grid.rows - bpRows) / 2));

    return {
      number: 3,
      name: 'Level 3: Expanded Network',
      theme: 'deep-grove',
      cellSize: 32,
      targetArea: bpCols * bpRows,
      initialResources: 56,
      blueprint: {
        col: startCol,
        row: startRow,
        cols: bpCols,
        rows: bpRows,
        label: `Trace around (${bpCols}×${bpRows} = ${bpCols * bpRows})`,
      },
      dormantCells: [
        { col: Math.max(0, startCol - 2), row: startRow + 1 },
        { col: Math.min(grid.cols - 1, startCol + bpCols + 1), row: startRow + 2 },
        { col: startCol + 2, row: Math.max(0, startRow - 2) },
        { col: startCol + 2, row: Math.min(grid.rows - 1, startRow + bpRows + 1) },
      ],
      barriers: [
        { col: Math.max(0, startCol - 3), row: startRow, color: 'red' },
        { col: startCol + bpCols + 2, row: startRow + 1, color: 'amber' },
        { col: startCol + 1, row: Math.min(grid.rows - 1, startRow + bpRows + 1), color: 'cyan' },
      ],
      restrictedCells: [
        { col: Math.max(0, startCol - 2), row: Math.max(0, startRow - 1) },
        { col: Math.max(0, startCol - 3), row: Math.max(0, startRow - 1) },
        { col: Math.min(grid.cols - 1, startCol + bpCols + 1), row: Math.min(grid.rows - 1, startRow + bpRows) },
        { col: Math.min(grid.cols - 1, startCol + bpCols + 2), row: Math.min(grid.rows - 1, startRow + bpRows) },
      ],
      hyphaeLinks: [
        { from: { col: startCol - 1, row: startRow }, to: { col: startCol + bpCols, row: startRow } },
        { from: { col: startCol - 1, row: startRow + bpRows - 1 }, to: { col: startCol + bpCols, row: startRow + bpRows - 1 } },
        { from: { col: startCol, row: startRow - 1 }, to: { col: startCol, row: startRow + bpRows } },
        { from: { col: startCol + bpCols - 1, row: startRow - 1 }, to: { col: startCol + bpCols - 1, row: startRow + bpRows } },
      ],
      hint: 'Level 3: Navigate the expanded grid and interconnected hyphae network to enclose 20 cells.',
    };
  }

  if (levelNumber === 2) {
    const bpCols = 4;
    const bpRows = 3;
    const startCol = Math.max(2, Math.floor((grid.cols - bpCols) / 2));
    const startRow = Math.max(2, Math.floor((grid.rows - bpRows) / 2));

    return {
      number: 2,
      name: 'Level 2: Deeper Fungal Grove',
      theme: 'deep-grove',
      targetArea: bpCols * bpRows,
      initialResources: 42,
      blueprint: {
        col: startCol,
        row: startRow,
        cols: bpCols,
        rows: bpRows,
        label: `Trace around (${bpCols}×${bpRows} = ${bpCols * bpRows})`,
      },
      dormantCells: [
        { col: Math.max(0, startCol - 2), row: startRow },
        { col: Math.max(0, startCol - 2), row: startRow + 2 },
        { col: Math.min(grid.cols - 1, startCol + bpCols + 1), row: startRow + 1 },
        { col: Math.min(grid.cols - 1, startCol + bpCols + 2), row: startRow },
        { col: startCol + 1, row: Math.max(0, startRow - 2) },
        { col: startCol + 2, row: Math.min(grid.rows - 1, startRow + bpRows + 1) },
      ],
      barriers: [
        { col: Math.max(0, startCol - 3), row: startRow + 1, color: 'red' },
        { col: startCol, row: Math.max(0, startRow - 2), color: 'amber' },
        { col: Math.min(grid.cols - 1, startCol + bpCols + 2), row: startRow + 2, color: 'cyan' },
      ],
      hint: 'Level 2: Route around dormant spores and red, amber, and cyan barriers to enclose the 4×3 chamber.',
    };
  }

  const bpCols = 3;
  const bpRows = 2;
  const startCol = Math.max(1, Math.floor((grid.cols - bpCols) / 2));
  const startRow = Math.max(1, Math.floor((grid.rows - bpRows) / 2));

  return {
    number: 1,
    name: 'Level 1: Tutorial Room',
    theme: 'tutorial',
    targetArea: bpCols * bpRows,
    initialResources: 30,
    blueprint: {
      col: startCol,
      row: startRow,
      cols: bpCols,
      rows: bpRows,
      label: `Trace around (${bpCols}×${bpRows} = ${bpCols * bpRows})`,
    },
    dormantCells: [
      { col: Math.max(0, startCol - 2), row: startRow + 1 },
      { col: Math.min(grid.cols - 1, startCol + bpCols + 1), row: startRow },
      { col: Math.min(grid.cols - 1, startCol + bpCols + 2), row: startRow + 1 },
    ],
    hint: 'Level 1 Tutorial: Avoid dormant spore dead-ends and enclose the exact 3×2 chamber (6 cells).',
  };
}
