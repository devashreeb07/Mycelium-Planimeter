export function getLevelConfig(levelNumber, grid) {
  if (levelNumber === 1) {
    const bpCols = 3;
    const bpRows = 2;
    const startCol = Math.max(1, Math.floor((grid.cols - bpCols) / 2));
    const startRow = Math.max(1, Math.floor((grid.rows - bpRows) / 2));

    return {
      number: 1,
      name: 'Level 1: Tutorial Room',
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

  return getLevelConfig(1, grid);
}
