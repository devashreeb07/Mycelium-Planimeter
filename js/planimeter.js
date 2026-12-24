export class Planimeter {
  constructor() {
    this.pole = { x: 0, y: 0 };
    this.elbow = { x: 0, y: 0 };
    this.tracer = { x: 0, y: 0 };
    this.armA = 180; // pole -> elbow
    this.armB = 180; // elbow -> tracer
    this.elbowAngle = 0;
    this.aligned = true;
  }

  configureForGrid(grid) {
    // Anchor the pole just outside the left-center of the grid so all cells are reachable
    const maxSpan = Math.hypot(grid.width, grid.height);
    this.armA = Math.max(140, maxSpan * 0.62);
    this.armB = Math.max(140, maxSpan * 0.62);

    this.pole.x = Math.max(24, grid.offsetX - 18);
    this.pole.y = grid.offsetY + grid.height * 0.5;
  }

  solve(tracerX, tracerY) {
    this.tracer.x = tracerX;
    this.tracer.y = tracerY;

    const dx = tracerX - this.pole.x;
    const dy = tracerY - this.pole.y;
    const rawDist = Math.hypot(dx, dy) || 0.001;

    const minDist = Math.abs(this.armA - this.armB) + 8;
    const maxDist = this.armA + this.armB - 8;
    const dist = Math.max(minDist, Math.min(maxDist, rawDist));

    this.aligned = rawDist >= minDist && rawDist <= maxDist;

    // Law of cosines for exact elbow joint position
    const cosAngle =
      (this.armA * this.armA + dist * dist - this.armB * this.armB) /
      (2 * this.armA * dist);
    const clampedCos = Math.max(-1, Math.min(1, cosAngle));
    const offsetAngle = Math.acos(clampedCos);
    const baseAngle = Math.atan2(dy, dx);

    const elbowDir = baseAngle - offsetAngle;
    this.elbow.x = this.pole.x + Math.cos(elbowDir) * this.armA;
    this.elbow.y = this.pole.y + Math.sin(elbowDir) * this.armA;

    const angleToPole = Math.atan2(this.pole.y - this.elbow.y, this.pole.x - this.elbow.x);
    const angleToTracer = Math.atan2(this.tracer.y - this.elbow.y, this.tracer.x - this.elbow.x);
    this.elbowAngle = Math.abs(((angleToTracer - angleToPole + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
  }
}
