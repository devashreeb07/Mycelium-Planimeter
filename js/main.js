import { CONFIG } from './config.js';
import { createInitialState } from './state.js';
import { Renderer } from './renderer.js';
import { CELL_STATE, isBarrierCell } from './grid.js';
import { InputController } from './input.js';
import { encloseTerritory, calculateMetrics, compareWithTarget } from './territory.js';
import { BARRIER_PHASES, BARRIER_CYCLE_SECONDS, isBarrierActive } from './barriers.js';

const canvas = document.getElementById('game-canvas');
const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');
const statLevel = document.getElementById('stat-level');
const statArea = document.getElementById('stat-area');
const statTarget = document.getElementById('stat-target');
const statResources = document.getElementById('stat-resources');
const statEnergy = document.getElementById('stat-energy');
const statBiomass = document.getElementById('stat-biomass');
const statScore = document.getElementById('stat-score');
const barrierHud = document.getElementById('barrier-hud');
const statBarrier = document.getElementById('stat-barrier');
const statusText = document.getElementById('status-text');
const tutMove = document.getElementById('tut-move');
const tutRoll = document.getElementById('tut-roll');
const tutTrace = document.getElementById('tut-trace');
const tutAlign = document.getElementById('tut-align');
const tutExact = document.getElementById('tut-exact');
const tutorialCard = document.getElementById('tutorial-card');
const completeBanner = document.getElementById('complete-banner');
const completeTitle = document.getElementById('complete-title');
const completeSummary = document.getElementById('complete-summary');
const btnNextLevel = document.getElementById('btn-next-level');
const btnReplay = document.getElementById('btn-replay');

const renderer = new Renderer(canvas);
let state = createInitialState(renderer.width, renderer.height);
let lastFrameTime = performance.now();

function updateTutorialUI() {
  if (!state.tutorial) return;
  tutMove.classList.toggle('done', state.tutorial.moved);
  tutRoll.classList.toggle('done', state.tutorial.rolled);
  tutTrace.classList.toggle('done', state.tutorial.traced);
  tutAlign.classList.toggle('done', state.tutorial.aligned);
  tutExact.classList.toggle('done', state.tutorial.exactMatch);
}

function checkAlignmentChallenge() {
  if (!state.tutorial || state.tutorial.aligned || !state.blueprint) return;
  const targetCol = Math.max(0, state.blueprint.col - 1);
  const targetRow = Math.max(0, state.blueprint.row - 1);
  if (state.cursor.col === targetCol && state.cursor.row === targetRow) {
    state.tutorial.aligned = true;
    state.resources += 5;
    state.boundaryWheel.triggerPulse();
    state.statusMessage = 'Planimeter aligned! +5 spores bonus.';
    updateHUD();
  }
}

function updateHUD() {
  statLevel.textContent = `${state.level}/5`;
  statArea.textContent = state.area.toFixed(0);
  statTarget.textContent = String(state.targetArea);
  statResources.textContent = String(state.resources);
  const pct = Math.max(0, Math.round(state.energy));
  statEnergy.textContent = `${pct}%`;
  statEnergy.style.color =
    pct <= 25 ? '#e05c5c' : pct <= 55 ? '#e2b857' : '#7ce89f';
  statBiomass.textContent = String(state.biomass);
  statScore.textContent = String(state.score);
  if (state.level >= 2) {
    barrierHud.style.display = '';
    const activeName = BARRIER_PHASES[state.barrierPhase];
    const remaining = Math.max(0, BARRIER_CYCLE_SECONDS - state.barrierTimer);
    statBarrier.textContent = `${activeName.toUpperCase()} ${remaining.toFixed(1)}s`;
    statBarrier.style.color =
      activeName === 'red' ? '#e05c5c' : activeName === 'amber' ? '#e2b857' : '#4dd0e1';
  } else {
    barrierHud.style.display = 'none';
  }
  statusText.textContent = state.statusMessage;
  btnStart.textContent = state.running ? 'Pause' : 'Start';
  updateTutorialUI();
}

function toggleRunning() {
  state.running = !state.running;
  state.statusMessage = state.running
    ? 'Simulation running.'
    : 'Paused.';
  updateHUD();
}

function loadLevel(levelNumber) {
  state = createInitialState(renderer.width, renderer.height, levelNumber);
  renderer.setTheme(state.theme);
  completeTitle.style.color = '';
  completeBanner.classList.add('hidden');
  tutorialCard.style.display = state.level === 1 ? '' : 'none';
  updateHUD();
}

function resetGame() {
  loadLevel(state.level);
}

function handleResize() {
  renderer.resize();
  state.grid.resize(renderer.width, renderer.height);
  state.cursor.col = Math.min(state.cursor.col, Math.max(0, state.grid.cols - 1));
  state.cursor.row = Math.min(state.cursor.row, Math.max(0, state.grid.rows - 1));
  state.planimeter.configureForGrid(state.grid);
}

function syncTerritoryMetrics(newlyClaimed = 0) {
  const metrics = calculateMetrics(state.grid);
  const comparison = compareWithTarget(metrics.area, state.targetArea);
  state.area = metrics.area;
  state.accuracy = comparison.accuracy;
  state.biomass = metrics.biomass;
  state.score = metrics.score;

  if (newlyClaimed > 0) {
    state.resources += newlyClaimed * CONFIG.claimReward;
    state.energy = Math.min(
      CONFIG.maxEnergy,
      state.energy + newlyClaimed * CONFIG.energyClaimRestore
    );
  }

  if (comparison.status === 'match') {
    if (!state.targetCompleted) {
      state.targetCompleted = true;
      state.levelComplete = true;
      state.running = false;
      state.tutorial.exactMatch = true;
      state.resources += CONFIG.completionBonus;
      const pctEnergy = Math.round(state.energy);
      const rating =
        pctEnergy >= 60 && state.resources >= 15
          ? '★★★ Master'
          : pctEnergy >= 30 && state.resources >= 5
          ? '★★☆ Skilled'
          : '★☆☆ Complete';
      const isFinal = state.level >= 5;
      completeTitle.textContent = isFinal
        ? 'The Final Grove Complete!'
        : `${state.levelName.split(':')[0]} Complete!`;
      btnNextLevel.style.display = isFinal ? 'none' : '';
      state.statusMessage = `${completeTitle.textContent} +${CONFIG.completionBonus} spores bonus (${rating}).`;
      completeSummary.textContent = `Area: ${comparison.area}/${comparison.target} • Energy: ${pctEnergy}% • Spores: ${state.resources} • Score: ${state.score} • ${rating}`;
      completeBanner.classList.remove('hidden');
    } else {
      state.statusMessage = `Exact target match! ${comparison.area}/${comparison.target} cells (100% accuracy).`;
    }
  } else if (comparison.status === 'over') {
    state.statusMessage = `Over target by ${comparison.delta} cell${comparison.delta === 1 ? '' : 's'} (${comparison.accuracy}% accuracy).`;
  } else if (newlyClaimed > 0) {
    state.statusMessage = `Enclosed +${newlyClaimed} cell${newlyClaimed === 1 ? '' : 's'} (+${newlyClaimed * CONFIG.claimReward} spores) — ${Math.abs(comparison.delta)} more to target.`;
  }
  updateHUD();
}

function recordTracePoint(cell) {
  const last = state.tracePath[state.tracePath.length - 1];
  if (!last || last.col !== cell.col || last.row !== cell.row) {
    state.tracePath.push({ col: cell.col, row: cell.row });
  }
}

function setBoundaryAt(cell, button) {
  if (!cell || state.levelComplete) return;
  const current = state.grid.getCell(cell.col, cell.row);
  if (current === CELL_STATE.DORMANT) {
    state.statusMessage = 'Dormant spore dead-end — trace around it!';
    updateHUD();
    return;
  }
  if (current === CELL_STATE.RESTRICTED) {
    state.statusMessage = 'Restricted cavern rock — inaccessible section!';
    updateHUD();
    return;
  }
  if (isBarrierCell(current) && isBarrierActive(current, state.barrierPhase)) {
    const label =
      current === CELL_STATE.BARRIER_RED
        ? 'Red'
        : current === CELL_STATE.BARRIER_AMBER
        ? 'Amber'
        : 'Cyan';
    state.statusMessage = `${label} barrier active — wait for phase shift or route around it.`;
    updateHUD();
    return;
  }
  const target = button === 2 ? CELL_STATE.EMPTY : CELL_STATE.BOUNDARY;
  state.cursor = { col: cell.col, row: cell.row };

  if (current === target) return;

  if (target === CELL_STATE.BOUNDARY) {
    if (state.resources < CONFIG.traceCost) {
      state.statusMessage = 'Out of spores! Right-click a boundary cell to refund or press R to reset.';
      updateHUD();
      return;
    }
    if (state.energy < CONFIG.energyTraceCost) {
      state.statusMessage = 'Network energy depleted! Enclose territory or press R to reset.';
      updateHUD();
      return;
    }
    state.resources -= CONFIG.traceCost;
    state.energy = Math.max(0, state.energy - CONFIG.energyTraceCost);
    state.grid.setCell(cell.col, cell.row, target);
    state.boundaryWheel.triggerPulse();
    for (const w of state.secondaryWheels) w.triggerPulse();
    state.tutorial.traced = true;
    checkAlignmentChallenge();
    recordTracePoint(cell);
    const newlyClaimed = encloseTerritory(state.grid);
    syncTerritoryMetrics(newlyClaimed);
  } else {
    if (current === CELL_STATE.BOUNDARY) {
      state.resources += CONFIG.traceCost;
    }
    state.grid.setCell(cell.col, cell.row, target);
    state.boundaryWheel.triggerPulse();
    state.tracePath = [];
    syncTerritoryMetrics(0);
  }
}

function toggleCellAtCursor() {
  const { col, row } = state.cursor;
  const current = state.grid.getCell(col, row);
  if (current === null) return;
  const button = current === CELL_STATE.BOUNDARY ? 2 : 0;
  setBoundaryAt({ col, row }, button);
}

function checkAdjacentSporeWarning() {
  if (!state.grid || state.levelComplete) return;
  const { col, row } = state.cursor;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [dc, dr] of dirs) {
    if (state.grid.getCell(col + dc, row + dr) === CELL_STATE.DORMANT) {
      state.statusMessage = 'Caution: dormant spore adjacent — plan a safe tracing route!';
      return;
    }
  }
}

function moveCursor(dc, dr) {
  const nextCol = state.cursor.col + dc;
  const nextRow = state.cursor.row + dr;
  if (!state.grid.inBounds(nextCol, nextRow)) return;

  const targetCell = state.grid.getCell(nextCol, nextRow);
  if (targetCell === CELL_STATE.DORMANT) {
    state.boundaryWheel.triggerPulse();
    state.statusMessage = 'Obstacle: dormant spore dead-end! Navigate around it.';
    updateHUD();
    return;
  }
  if (targetCell === CELL_STATE.RESTRICTED) {
    state.boundaryWheel.triggerPulse();
    state.statusMessage = 'Restricted section — inaccessible! Plan another route.';
    updateHUD();
    return;
  }
  if (isBarrierCell(targetCell) && isBarrierActive(targetCell, state.barrierPhase)) {
    state.boundaryWheel.triggerPulse();
    state.statusMessage = 'Obstacle: active barrier! Wait for phase shift or route around it.';
    updateHUD();
    return;
  }

  state.cursor.col = nextCol;
  state.cursor.row = nextRow;
  state.tutorial.moved = true;
  checkAlignmentChallenge();
  checkAdjacentSporeWarning();
  updateTutorialUI();
  updateHUD();
}

new InputController(canvas, {
  onPointerMove(x, y, isDrawing, button) {
    const cell = state.grid.screenToCell(x, y);
    if (cell && (!state.hoveredCell || state.hoveredCell.col !== cell.col || state.hoveredCell.row !== cell.row)) {
      state.tutorial.moved = true;
      updateTutorialUI();
    }
    state.hoveredCell = cell;
    if (isDrawing && cell) {
      setBoundaryAt(cell, button);
    }
  },
  onPointerDown(x, y, button) {
    const cell = state.grid.screenToCell(x, y);
    state.hoveredCell = cell;
    setBoundaryAt(cell, button);
  },
  onPointerLeave() {
    state.hoveredCell = null;
  },
  onMoveCursor: moveCursor,
  onToggleCell: toggleCellAtCursor,
  onTogglePause: toggleRunning,
  onReset: resetGame,
});

function loop(now) {
  const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
  lastFrameTime = now;

  if (state.running) {
    state.time += dt;
    if (!state.levelComplete && state.energy > 0) {
      state.energy = Math.max(0, state.energy - dt * 0.6);
      if (state.energy <= 0) {
        state.levelComplete = true;
        state.running = false;
        completeTitle.textContent = 'Network Depleted — Defeat';
        completeTitle.style.color = '#e05c5c';
        btnNextLevel.style.display = 'none';
        completeSummary.textContent = `Area: ${state.area}/${state.targetArea} • Spores: ${state.resources} • Score: ${state.score}`;
        state.statusMessage = 'Defeat — network energy ran out. Press R or Play Again to restart.';
        completeBanner.classList.remove('hidden');
        updateHUD();
      }
    }
  }

  if (state.level >= 2 && !state.levelComplete) {
    state.barrierTimer += dt;
    if (state.barrierTimer >= BARRIER_CYCLE_SECONDS) {
      state.barrierTimer = 0;
      state.barrierPhase = (state.barrierPhase + 1) % BARRIER_PHASES.length;
      if (state.tempGates && state.tempGates.length > 0) {
        for (const g of state.tempGates) {
          if (!state.grid.inBounds(g.col, g.row)) continue;
          const cell = state.grid.getCell(g.col, g.row);
          if (state.barrierPhase === g.activeOnPhase) {
            if (cell === CELL_STATE.EMPTY) state.grid.setCell(g.col, g.row, CELL_STATE.RESTRICTED);
          } else if (cell === CELL_STATE.RESTRICTED) {
            state.grid.setCell(g.col, g.row, CELL_STATE.EMPTY);
          }
        }
      }
      const activeName = BARRIER_PHASES[state.barrierPhase].toUpperCase();
      state.statusMessage = `Barrier phase shifted: ${activeName} barriers are now active.`;
    }
    updateHUD();
  }

  if (state.movingSpores && state.movingSpores.length > 0 && !state.levelComplete) {
    state.sporeTimer += dt;
    if (state.sporeTimer >= 0.9) {
      state.sporeTimer = 0;
      for (const s of state.movingSpores) {
        let nextCol = s.col + s.dc;
        let nextRow = s.row + s.dr;
        if (
          nextCol < s.minCol ||
          nextCol > s.maxCol ||
          nextRow < s.minRow ||
          nextRow > s.maxRow ||
          !state.grid.inBounds(nextCol, nextRow) ||
          state.grid.getCell(nextCol, nextRow) !== CELL_STATE.EMPTY
        ) {
          s.dc = -s.dc;
          s.dr = -s.dr;
          nextCol = s.col + s.dc;
          nextRow = s.row + s.dr;
        }
        if (
          state.grid.inBounds(nextCol, nextRow) &&
          state.grid.getCell(nextCol, nextRow) === CELL_STATE.EMPTY
        ) {
          if (state.grid.getCell(s.col, s.row) === CELL_STATE.DORMANT) {
            state.grid.setCell(s.col, s.row, CELL_STATE.EMPTY);
          }
          s.col = nextCol;
          s.row = nextRow;
          state.grid.setCell(s.col, s.row, CELL_STATE.DORMANT);
        }
      }
    }
  }

  const targetCell = state.grid.cellToScreen(state.cursor.col, state.cursor.row);
  const half = state.grid.cellSize / 2;
  state.boundaryWheel.update(targetCell.x + half, targetCell.y + half, dt);
  for (const w of state.secondaryWheels) {
    const mirrorCol = Math.max(0, state.grid.cols - 1 - state.cursor.col);
    const mirrorRow = Math.max(0, state.grid.rows - 1 - state.cursor.row);
    const mPos = state.grid.cellToScreen(mirrorCol, mirrorRow);
    w.update(mPos.x + half, mPos.y + half, dt);
  }
  if (!state.tutorial.rolled && state.boundaryWheel.revolutions >= 0.25) {
    state.tutorial.rolled = true;
    updateTutorialUI();
  }
  state.planimeter.solve(state.boundaryWheel.x, state.boundaryWheel.y);

  renderer.render(state);
  requestAnimationFrame(loop);
}

window.addEventListener('resize', handleResize);
btnStart.addEventListener('click', toggleRunning);
btnReset.addEventListener('click', resetGame);
btnNextLevel.addEventListener('click', () => loadLevel(state.level + 1));
btnReplay.addEventListener('click', resetGame);

updateHUD();
requestAnimationFrame(loop);
