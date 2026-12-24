import { CONFIG } from './config.js';

export const CELL_STATE = {
  EMPTY: 0,
  CLAIMED: 1,
  BOUNDARY: 2,
  DORMANT: 3,
  BARRIER_RED: 4,
  BARRIER_AMBER: 5,
  BARRIER_CYAN: 6,
  RESTRICTED: 7,
};

export function isBarrierCell(cell) {
  return (
    cell === CELL_STATE.BARRIER_RED ||
    cell === CELL_STATE.BARRIER_AMBER ||
    cell === CELL_STATE.BARRIER_CYAN
  );
}

export class Grid {
  constructor(cellSize = CONFIG.gridSize) {
    this.cellSize = cellSize;
    this.cols = 0;
    this.rows = 0;
    this.offsetX = 0;
    this.offsetY = 0;
    this.cells = [];
  }

  resize(canvasWidth, canvasHeight, padding = 48) {
    const usableW = Math.max(this.cellSize, canvasWidth - padding * 2);
    const usableH = Math.max(this.cellSize, canvasHeight - padding * 2);

    const newCols = Math.max(4, Math.floor(usableW / this.cellSize));
    const newRows = Math.max(4, Math.floor(usableH / this.cellSize));

    const prevCells = this.cells;
    const prevCols = this.cols;
    const prevRows = this.rows;

    this.cols = newCols;
    this.rows = newRows;
    this.offsetX = Math.floor((canvasWidth - this.cols * this.cellSize) / 2);
    this.offsetY = Math.floor((canvasHeight - this.rows * this.cellSize) / 2);

    this.cells = Array.from({ length: this.rows }, (_, r) =>
      Array.from({ length: this.cols }, (_, c) =>
        r < prevRows && c < prevCols ? prevCells[r][c] : CELL_STATE.EMPTY
      )
    );
  }

  reset() {
    for (let r = 0; r < this.rows; r++) {
      this.cells[r].fill(CELL_STATE.EMPTY);
    }
  }

  inBounds(col, row) {
    return col >= 0 && col < this.cols && row >= 0 && row < this.rows;
  }

  getCell(col, row) {
    if (!this.inBounds(col, row)) return null;
    return this.cells[row][col];
  }

  setCell(col, row, value) {
    if (!this.inBounds(col, row)) return false;
    this.cells[row][col] = value;
    return true;
  }

  screenToCell(x, y) {
    const col = Math.floor((x - this.offsetX) / this.cellSize);
    const row = Math.floor((y - this.offsetY) / this.cellSize);
    if (!this.inBounds(col, row)) return null;
    return { col, row };
  }

  cellToScreen(col, row) {
    return {
      x: this.offsetX + col * this.cellSize,
      y: this.offsetY + row * this.cellSize,
    };
  }

  getClaimedCount() {
    let count = 0;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.cells[r][c] === CELL_STATE.CLAIMED) count++;
      }
    }
    return count;
  }

  get width() {
    return this.cols * this.cellSize;
  }

  get height() {
    return this.rows * this.cellSize;
  }
}
