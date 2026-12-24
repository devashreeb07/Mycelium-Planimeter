export function getLevelConfig(levelNumber, grid) {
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
