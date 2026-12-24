import { createInitialState } from './state.js';
import { Renderer } from './renderer.js';

const canvas = document.getElementById('game-canvas');
const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');
const statArea = document.getElementById('stat-area');
const statBiomass = document.getElementById('stat-biomass');
const statScore = document.getElementById('stat-score');
const statusText = document.getElementById('status-text');

const renderer = new Renderer(canvas);
let state = createInitialState(renderer.width, renderer.height);
let lastFrameTime = performance.now();

function updateHUD() {
  statArea.textContent = state.area.toFixed(2);
  statBiomass.textContent = String(state.biomass);
  statScore.textContent = String(state.score);
  statusText.textContent = state.statusMessage;
  btnStart.textContent = state.running ? 'Pause' : 'Start';
}

function toggleRunning() {
  state.running = !state.running;
  state.statusMessage = state.running
    ? 'Simulation running.'
    : 'Paused.';
  updateHUD();
}

function resetGame() {
  state = createInitialState(renderer.width, renderer.height);
  updateHUD();
}

function handleResize() {
  renderer.resize();
  state.grid.resize(renderer.width, renderer.height);
}

function handleMouseMove(e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  state.hoveredCell = state.grid.screenToCell(x, y);
}

function handleMouseLeave() {
  state.hoveredCell = null;
}

function loop(now) {
  const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
  lastFrameTime = now;

  if (state.running) {
    state.time += dt;
  }

  renderer.render(state);
  requestAnimationFrame(loop);
}

window.addEventListener('resize', handleResize);
canvas.addEventListener('mousemove', handleMouseMove);
canvas.addEventListener('mouseleave', handleMouseLeave);
btnStart.addEventListener('click', toggleRunning);
btnReset.addEventListener('click', resetGame);

updateHUD();
requestAnimationFrame(loop);
