import { CONFIG } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.width = Math.max(1, Math.floor(rect.width));
    this.height = Math.max(1, Math.floor(rect.height));

    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  clear() {
    this.ctx.fillStyle = CONFIG.colors.background;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  drawGrid() {
    const step = CONFIG.gridSize;
    const ctx = this.ctx;

    ctx.save();
    ctx.lineWidth = 1;

    for (let x = 0; x <= this.width; x += step) {
      const isMajor = (x / step) % 4 === 0;
      ctx.strokeStyle = isMajor ? CONFIG.colors.gridMajor : CONFIG.colors.gridLine;
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, this.height);
      ctx.stroke();
    }

    for (let y = 0; y <= this.height; y += step) {
      const isMajor = (y / step) % 4 === 0;
      ctx.strokeStyle = isMajor ? CONFIG.colors.gridMajor : CONFIG.colors.gridLine;
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(this.width, y + 0.5);
      ctx.stroke();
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

  render(state) {
    this.clear();
    this.drawGrid();
    this.drawOrigin();
    this.drawCanvasInfo();

    if (!state.running && state.nodes.length === 0) {
      this.ctx.save();
      this.ctx.fillStyle = CONFIG.colors.textMuted;
      this.ctx.font = '500 14px system-ui, -apple-system, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(
        'Single-screen 2D Canvas ready',
        this.width / 2,
        this.height / 2 + 28
      );
      this.ctx.restore();
    }
  }
}
