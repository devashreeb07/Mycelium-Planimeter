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
      hint: 'Level 1 Tutorial: Trace a closed boundary around the dashed 3×2 chamber to enclose 6 cells.',
    };
  }

  return getLevelConfig(1, grid);
}
