import { CELL_STATE } from './grid.js';

export const BARRIER_PHASES = ['red', 'amber', 'cyan'];
export const BARRIER_CYCLE_SECONDS = 3.5;

export function getBarrierColorName(cell) {
  if (cell === CELL_STATE.BARRIER_RED) return 'red';
  if (cell === CELL_STATE.BARRIER_AMBER) return 'amber';
  if (cell === CELL_STATE.BARRIER_CYAN) return 'cyan';
  return null;
}

export function isBarrierActive(cell, phaseIndex) {
  const color = getBarrierColorName(cell);
  if (!color) return false;
  return color === BARRIER_PHASES[phaseIndex % BARRIER_PHASES.length];
}
