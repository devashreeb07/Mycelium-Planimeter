import { CONFIG } from './config.js';

export function createInitialState() {
  return {
    running: false,
    time: 0,
    area: 0,
    biomass: CONFIG.initialBiomass,
    score: CONFIG.initialScore,
    nodes: [],
    statusMessage: 'Ready — click Start to begin.',
  };
}
