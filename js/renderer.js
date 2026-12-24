import { CONFIG } from './config.js';
import { CELL_STATE } from './grid.js';
import { isBarrierActive } from './barriers.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.envCanvas = document.createElement('canvas');
    this.envCtx = this.envCanvas.getContext('2d');
    this.theme = 'tutorial';
    this.spores = [];
    this.width = 0;
    this.height = 0;
    this.resize();
  }

  setTheme(theme) {
    if (this.theme === theme) return;
    this.theme = theme || 'tutorial';
    this.buildEnvironment();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.width = Math.max(1, Math.floor(rect.width));
    this.height = Math.max(1, Math.floor(rect.height));

    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.envCanvas.width = this.width;
    this.envCanvas.height = this.height;
    this.initSpores();
    this.buildEnvironment();
  }

  // Deterministic pseudo-random helper for repeatable grove scenery
  seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  initSpores() {
    const rand = this.seededRandom(1337);
    this.spores = Array.from({ length: CONFIG.sporeCount }, () => ({
      x: rand() * this.width,
      y: rand() * this.height,
      r: 1 + rand() * 2.2,
      speedY: 4 + rand() * 10,
      driftAmp: 8 + rand() * 18,
      driftFreq: 0.4 + rand() * 0.9,
      phase: rand() * Math.PI * 2,
      alpha: 0.25 + rand() * 0.55,
    }));
  }

  buildEnvironment() {
    const ctx = this.envCtx;
    const w = this.width;
    const h = this.height;
    const rand = this.seededRandom(42);

    // 1. Deep subterranean cavern radial gradient
    const isDeepGrove = this.theme === 'deep-grove';
    const isMaze = this.theme === 'maze';
    const isFinal = this.theme === 'final-grove';
    const bgGrad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      Math.min(w, h) * 0.08,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.72
    );
    bgGrad.addColorStop(
      0,
      isFinal
        ? '#142b26'
        : isMaze
        ? '#1b1628'
        : isDeepGrove
        ? '#102429'
        : CONFIG.colors.cavernCenter
    );
    bgGrad.addColorStop(
      0.65,
      isFinal
        ? '#0d141c'
        : isMaze
        ? '#0f0c16'
        : isDeepGrove
        ? '#0a1216'
        : CONFIG.colors.background
    );
    bgGrad.addColorStop(
      1,
      isFinal
        ? '#06080d'
        : isMaze
        ? '#07050a'
        : isDeepGrove
        ? '#05080b'
        : CONFIG.colors.cavernEdge
    );
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle organic soil patches
    for (let i = 0; i < 28; i++) {
      const px = rand() * w;
      const py = rand() * h;
      const pr = 40 + rand() * 120;
      const patch = ctx.createRadialGradient(px, py, 0, px, py, pr);
      patch.addColorStop(0, 'rgba(30, 52, 38, 0.16)');
      patch.addColorStop(1, 'rgba(11, 18, 14, 0)');
      ctx.fillStyle = patch;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Ambient background mycelium filaments
    ctx.save();
    ctx.strokeStyle = CONFIG.colors.myceliumDim;
    ctx.lineCap = 'round';
    const rootCount = 14;
    for (let i = 0; i < rootCount; i++) {
      let x = rand() * w;
      let y = rand() < 0.5 ? (rand() < 0.5 ? 0 : h) : rand() * h;
      let angle = Math.atan2(h / 2 - y, w / 2 - x) + (rand() - 0.5) * 0.8;
      ctx.lineWidth = 0.8 + rand() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      const steps = 10 + Math.floor(rand() * 12);
      for (let s = 0; s < steps; s++) {
        angle += (rand() - 0.5) * 0.65;
        const len = 18 + rand() * 26;
        x += Math.cos(angle) * len;
        y += Math.sin(angle) * len;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 4. Fungal grove clusters along the cavern edges
    const drawMushroom = (mx, my, scale, isAmber) => {
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(scale, scale);

      // Soft bioluminescent aura
      const aura = ctx.createRadialGradient(0, -18, 2, 0, -18, 34);
      aura.addColorStop(
        0,
        isAmber ? 'rgba(226, 184, 87, 0.22)' : CONFIG.colors.fungusCapGlow
      );
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -18, 34, 0, Math.PI * 2);
      ctx.fill();

      // Stalk
      ctx.strokeStyle = CONFIG.colors.fungusStalk;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-2, -10, 0, -16);
      ctx.stroke();

      // Cap
      ctx.fillStyle = isAmber
        ? CONFIG.colors.fungusCapAmber
        : CONFIG.colors.fungusCapTeal;
      ctx.beginPath();
      ctx.ellipse(0, -17, 13, 7, 0, Math.PI, 0, false);
      ctx.quadraticCurveTo(0, -13, -13, -17);
      ctx.fill();

      ctx.restore();
    };

    const clusters = [
      { x: 38, y: h - 18 },
      { x: 96, y: h - 10 },
      { x: w - 48, y: h - 16 },
      { x: w - 110, y: h - 8 },
      { x: 52, y: 42 },
      { x: w - 60, y: 48 },
    ];
    for (const c of clusters) {
      const count = 2 + Math.floor(rand() * 2);
      for (let i = 0; i < count; i++) {
        const ox = (rand() - 0.5) * 34;
        const oy = (rand() - 0.5) * 14;
        const scale = 0.65 + rand() * 0.7;
        drawMushroom(c.x + ox, c.y + oy, scale, rand() < 0.35);
      }
    }

    // 5. Soft earthy vignette framing the subterranean chamber
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.32,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.75
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, CONFIG.colors.soilVignette);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  drawSpores(time) {
    const ctx = this.ctx;
    ctx.save();
    for (const s of this.spores) {
      const y = (s.y - time * s.speedY) % (this.height + 20);
      const wrappedY = y < -10 ? y + this.height + 20 : y;
      const x = s.x + Math.sin(time * s.driftFreq + s.phase) * s.driftAmp;
      const pulse = 0.65 + 0.35 * Math.sin(time * 2 + s.phase);

      ctx.globalAlpha = s.alpha * pulse;
      ctx.fillStyle = CONFIG.colors.spore;
      ctx.beginPath();
      ctx.arc(x, wrappedY, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  clear() {
    this.ctx.drawImage(this.envCanvas, 0, 0, this.width, this.height);
  }

  drawGrid(grid, hoveredCell, cursor, barrierPhase = 0) {
    if (!grid || grid.cols === 0 || grid.rows === 0) return;

    const ctx = this.ctx;
    const size = grid.cellSize;
    const ox = grid.offsetX;
    const oy = grid.offsetY;
    const gw = grid.width;
    const gh = grid.height;

    ctx.save();

    // Subtle darkened playfield surface for clear boundary contrast
    ctx.fillStyle = 'rgba(7, 13, 10, 0.34)';
    ctx.fillRect(ox, oy, gw, gh);

    // Draw claimed and boundary cells
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.cols; c++) {
        const cell = grid.cells[r][c];
        if (cell === CELL_STATE.EMPTY) continue;

        const x = ox + c * size;
        const y = oy + r * size;
        if (cell === CELL_STATE.CLAIMED) {
          ctx.fillStyle = 'rgba(77, 201, 122, 0.24)';
          ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
        } else if (cell === CELL_STATE.BOUNDARY) {
          ctx.fillStyle = 'rgba(226, 184, 87, 0.38)';
          ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
        } else if (cell === CELL_STATE.DORMANT) {
          ctx.fillStyle = 'rgba(92, 48, 56, 0.5)';
          ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
          // Subtle danger halo for safe-route planning
          ctx.strokeStyle = 'rgba(224, 108, 108, 0.22)';
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 3]);
          ctx.strokeRect(x - 1, y - 1, size + 2, size + 2);
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(224, 108, 108, 0.65)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(x + size / 2, y + size / 2, size * 0.24, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + size * 0.36, y + size * 0.36);
          ctx.lineTo(x + size * 0.64, y + size * 0.64);
          ctx.moveTo(x + size * 0.64, y + size * 0.36);
          ctx.lineTo(x + size * 0.36, y + size * 0.64);
          ctx.stroke();
        } else if (
          cell === CELL_STATE.BARRIER_RED ||
          cell === CELL_STATE.BARRIER_AMBER ||
          cell === CELL_STATE.BARRIER_CYAN
        ) {
          const active = isBarrierActive(cell, barrierPhase);
          const palette =
            cell === CELL_STATE.BARRIER_RED
              ? { fill: 'rgba(224, 92, 92, 0.34)', stroke: '#e05c5c' }
              : cell === CELL_STATE.BARRIER_AMBER
              ? { fill: 'rgba(226, 184, 87, 0.34)', stroke: '#e2b857' }
              : { fill: 'rgba(77, 208, 225, 0.32)', stroke: '#4dd0e1' };

          ctx.save();
          ctx.globalAlpha = active ? 1 : 0.28;
          ctx.fillStyle = palette.fill;
          ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
          ctx.strokeStyle = palette.stroke;
          ctx.lineWidth = active ? 2 : 1;
          if (!active) ctx.setLineDash([4, 3]);
          ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
          ctx.setLineDash([]);

          if (active) {
            ctx.beginPath();
            ctx.moveTo(x + 6, y + size - 6);
            ctx.lineTo(x + size - 6, y + 6);
            ctx.stroke();
          }
          ctx.restore();
        } else if (cell === CELL_STATE.RESTRICTED) {
          ctx.fillStyle = 'rgba(20, 24, 28, 0.85)';
          ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
          ctx.strokeStyle = 'rgba(110, 125, 135, 0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x + 3, y + 3);
          ctx.lineTo(x + size - 3, y + size - 3);
          ctx.moveTo(x + size - 3, y + 3);
          ctx.lineTo(x + 3, y + size - 3);
          ctx.stroke();
        }
      }
    }

    // Hover highlight for mouse feedback
    if (hoveredCell && grid.inBounds(hoveredCell.col, hoveredCell.row)) {
      const hx = ox + hoveredCell.col * size;
      const hy = oy + hoveredCell.row * size;
      ctx.fillStyle = 'rgba(124, 232, 159, 0.14)';
      ctx.fillRect(hx + 1, hy + 1, size - 2, size - 2);
      ctx.strokeStyle = CONFIG.colors.mycelium;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(hx + 1, hy + 1, size - 2, size - 2);
    }

    // Internal grid lines
    ctx.lineWidth = 1;
    for (let c = 0; c <= grid.cols; c++) {
      const x = ox + c * size + 0.5;
      const isMajor = c % 4 === 0;
      ctx.strokeStyle = isMajor ? CONFIG.colors.gridMajor : CONFIG.colors.gridLine;
      ctx.beginPath();
      ctx.moveTo(x, oy);
      ctx.lineTo(x, oy + gh);
      ctx.stroke();
    }

    for (let r = 0; r <= grid.rows; r++) {
      const y = oy + r * size + 0.5;
      const isMajor = r % 4 === 0;
      ctx.strokeStyle = isMajor ? CONFIG.colors.gridMajor : CONFIG.colors.gridLine;
      ctx.beginPath();
      ctx.moveTo(ox, y);
      ctx.lineTo(ox + gw, y);
      ctx.stroke();
    }

    // Outer boundary frame
    ctx.strokeStyle = 'rgba(124, 232, 159, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox + 0.5, oy + 0.5, gw - 1, gh - 1);

    // Active keyboard cursor indicator
    if (cursor && grid.inBounds(cursor.col, cursor.row)) {
      const cx = ox + cursor.col * size;
      const cy = oy + cursor.row * size;
      ctx.strokeStyle = CONFIG.colors.node;
      ctx.lineWidth = 2;
      ctx.strokeRect(cx + 2, cy + 2, size - 4, size - 4);
    }

    ctx.restore();
  }

  drawOrigin() {
    const cx = Math.floor(this.width / 2) + 0.5;
    const cy = Math.floor(this.height / 2) + 0.5;
    const ctx = this.ctx;

    ctx.save();
    ctx.strokeStyle = CONFIG.colors.myceliumGlow;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy);
    ctx.lineTo(cx + 12, cy);
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx, cy + 12);
    ctx.stroke();

    ctx.fillStyle = CONFIG.colors.mycelium;
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawCanvasInfo() {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = CONFIG.colors.textMuted;
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `2D Canvas: ${this.width} × ${this.height}`,
      this.width - 12,
      this.height - 10
    );
    ctx.restore();
  }

  drawBoundaryWheel(wheel) {
    if (!wheel || !wheel.initialized) return;

    const ctx = this.ctx;
    const { x, y, radius, spokeCount, angle, heading, pulse } = wheel;
    const glowRadius = radius * (1.55 + pulse * 0.4);

    ctx.save();
    ctx.translate(x, y);

    // Soft bioluminescent halo
    const aura = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, glowRadius);
    aura.addColorStop(0, `rgba(124, 232, 159, ${0.18 + pulse * 0.22})`);
    aura.addColorStop(1, 'rgba(124, 232, 159, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Rotating hyphae spokes
    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle = 'rgba(124, 232, 159, 0.72)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < spokeCount; i++) {
      const a = (i / spokeCount) * Math.PI * 2;
      const midA = a + 0.16;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(
        Math.cos(midA) * radius * 0.55,
        Math.sin(midA) * radius * 0.55,
        Math.cos(a) * radius,
        Math.sin(a) * radius
      );
      ctx.stroke();

      // Rim node bead
      ctx.fillStyle = i % 2 === 0 ? CONFIG.colors.mycelium : CONFIG.colors.node;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * radius, Math.sin(a) * radius, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer hyphae rim
    ctx.strokeStyle = CONFIG.colors.mycelium;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Heading indicator arrow
    ctx.save();
    ctx.rotate(heading);
    ctx.fillStyle = CONFIG.colors.node;
    ctx.beginPath();
    ctx.moveTo(radius + 7, 0);
    ctx.lineTo(radius + 1, -4);
    ctx.lineTo(radius + 1, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Center hub
    ctx.fillStyle = '#0c1510';
    ctx.strokeStyle = CONFIG.colors.node;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Minimal revolution readout
    ctx.fillStyle = CONFIG.colors.textMuted;
    ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`${wheel.revolutions.toFixed(2)} rev`, 0, radius + 9);

    ctx.restore();
  }

  drawPlanimeter(planimeter) {
    if (!planimeter) return;

    const ctx = this.ctx;
    const { pole, elbow, tracer, aligned } = planimeter;

    ctx.save();

    // Subtle arm shadows / organic glow
    ctx.strokeStyle = aligned
      ? 'rgba(124, 232, 159, 0.22)'
      : 'rgba(224, 108, 108, 0.35)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pole.x, pole.y);
    ctx.lineTo(elbow.x, elbow.y);
    ctx.lineTo(tracer.x, tracer.y);
    ctx.stroke();

    // Primary pole & tracer arms
    ctx.strokeStyle = aligned ? 'rgba(226, 184, 87, 0.72)' : '#e06c6c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pole.x, pole.y);
    ctx.lineTo(elbow.x, elbow.y);
    ctx.lineTo(tracer.x, tracer.y);
    ctx.stroke();

    // Pole anchor
    ctx.fillStyle = '#0c1510';
    ctx.strokeStyle = CONFIG.colors.node;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(pole.x, pole.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = CONFIG.colors.node;
    ctx.beginPath();
    ctx.arc(pole.x, pole.y, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Elbow joint
    ctx.fillStyle = '#112018';
    ctx.strokeStyle = CONFIG.colors.mycelium;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(elbow.x, elbow.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tiny angle readout near elbow
    const deg = Math.round((planimeter.elbowAngle * 180) / Math.PI);
    ctx.fillStyle = CONFIG.colors.textMuted;
    ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${deg}°`, elbow.x + 8, elbow.y - 4);

    ctx.restore();
  }

  drawTracePath(grid, tracePath) {
    if (!grid || !tracePath || tracePath.length < 2) return;

    const ctx = this.ctx;
    const half = grid.cellSize / 2;

    ctx.save();
    ctx.strokeStyle = 'rgba(124, 232, 159, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(124, 232, 159, 0.55)';
    ctx.shadowBlur = 8;

    ctx.beginPath();
    for (let i = 0; i < tracePath.length; i++) {
      const p = grid.cellToScreen(tracePath[i].col, tracePath[i].row);
      const x = p.x + half;
      const y = p.y + half;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  drawBlueprint(grid, blueprint, time) {
    if (!grid || !blueprint) return;

    const ctx = this.ctx;
    const size = grid.cellSize;
    const x = grid.offsetX + blueprint.col * size;
    const y = grid.offsetY + blueprint.row * size;
    const w = blueprint.cols * size;
    const h = blueprint.rows * size;
    const pulse = 0.55 + 0.35 * Math.sin(time * 2.4);

    ctx.save();
    ctx.fillStyle = `rgba(124, 232, 159, ${0.06 + pulse * 0.04})`;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = `rgba(226, 184, 87, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.setLineDash([]);

    if (blueprint.label) {
      ctx.fillStyle = 'rgba(226, 184, 87, 0.9)';
      ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(blueprint.label, x + w / 2, y - 6);
    }

    ctx.restore();
  }

  drawAlignmentBeacon(grid, blueprint, aligned, time) {
    if (!grid || !blueprint || aligned) return;

    const ctx = this.ctx;
    const size = grid.cellSize;
    const targetCol = Math.max(0, blueprint.col - 1);
    const targetRow = Math.max(0, blueprint.row - 1);
    const pos = grid.cellToScreen(targetCol, targetRow);
    const cx = pos.x + size / 2;
    const cy = pos.y + size / 2;
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);

    ctx.save();
    ctx.strokeStyle = `rgba(226, 184, 87, ${0.45 + pulse * 0.5})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, size * (0.28 + pulse * 0.14), 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = CONFIG.colors.node;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(226, 184, 87, 0.9)';
    ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('ALIGN', cx, pos.y - 3);
    ctx.restore();
  }

  drawHyphaeLinks(grid, hyphaeLinks, time) {
    if (!grid || !hyphaeLinks || hyphaeLinks.length === 0) return;

    const ctx = this.ctx;
    const half = grid.cellSize / 2;
    const pulse = 0.45 + 0.35 * Math.sin(time * 2.2);

    ctx.save();
    ctx.strokeStyle = `rgba(77, 208, 225, ${0.22 + pulse * 0.25})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 6]);

    for (const link of hyphaeLinks) {
      if (!grid.inBounds(link.from.col, link.from.row) || !grid.inBounds(link.to.col, link.to.row)) {
        continue;
      }
      const a = grid.cellToScreen(link.from.col, link.from.row);
      const b = grid.cellToScreen(link.to.col, link.to.row);
      ctx.beginPath();
      ctx.moveTo(a.x + half, a.y + half);
      ctx.lineTo(b.x + half, b.y + half);
      ctx.stroke();

      ctx.fillStyle = `rgba(124, 232, 159, ${0.5 + pulse * 0.4})`;
      ctx.beginPath();
      ctx.arc(a.x + half, a.y + half, 2.5, 0, Math.PI * 2);
      ctx.arc(b.x + half, b.y + half, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.setLineDash([]);
    ctx.restore();
  }

  render(state) {
    const now = performance.now() / 1000;
    this.clear();
    this.drawGrid(state.grid, state.hoveredCell, state.cursor, state.barrierPhase);
    this.drawHyphaeLinks(state.grid, state.hyphaeLinks, now);
    this.drawBlueprint(state.grid, state.blueprint, now);
    this.drawAlignmentBeacon(
      state.grid,
      state.blueprint,
      state.tutorial?.aligned,
      now
    );
    this.drawTracePath(state.grid, state.tracePath);
    this.drawPlanimeter(state.planimeter);
    if (state.secondaryWheels && state.secondaryWheels.length > 0 && state.boundaryWheel) {
      const ctx = this.ctx;
      ctx.save();
      ctx.strokeStyle =
        state.barrierPhase === 0
          ? 'rgba(224, 92, 92, 0.25)'
          : state.barrierPhase === 1
          ? 'rgba(226, 184, 87, 0.25)'
          : 'rgba(77, 208, 225, 0.25)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([5, 5]);
      for (const w of state.secondaryWheels) {
        ctx.beginPath();
        ctx.moveTo(state.boundaryWheel.x, state.boundaryWheel.y);
        ctx.lineTo(w.x, w.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
    this.drawBoundaryWheel(state.boundaryWheel);
    if (state.secondaryWheels) {
      for (const w of state.secondaryWheels) {
        this.drawBoundaryWheel(w);
      }
    }
    this.drawSpores(now);
    this.drawOrigin();
    this.drawCanvasInfo();
  }
}
