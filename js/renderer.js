import { CONFIG } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.envCanvas = document.createElement('canvas');
    this.envCtx = this.envCanvas.getContext('2d');
    this.spores = [];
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
    const bgGrad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      Math.min(w, h) * 0.08,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.72
    );
    bgGrad.addColorStop(0, CONFIG.colors.cavernCenter);
    bgGrad.addColorStop(0.65, CONFIG.colors.background);
    bgGrad.addColorStop(1, CONFIG.colors.cavernEdge);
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
    this.drawSpores(performance.now() / 1000);
    this.drawOrigin();
    this.drawCanvasInfo();

    if (!state.running && state.nodes.length === 0) {
      this.ctx.save();
      this.ctx.fillStyle = CONFIG.colors.textMuted;
      this.ctx.font = '500 14px system-ui, -apple-system, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(
        'Subterranean fungal grove ready',
        this.width / 2,
        this.height / 2 + 28
      );
      this.ctx.restore();
    }
  }
}
