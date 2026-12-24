export class BoundaryWheel {
  constructor(radius = 24, spokeCount = 8) {
    this.radius = radius;
    this.spokeCount = spokeCount;
    this.x = 0;
    this.y = 0;
    this.angle = 0;
    this.heading = 0;
    this.distance = 0;
    this.pulse = 0;
    this.initialized = false;
  }

  reset(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    this.angle = 0;
    this.heading = 0;
    this.distance = 0;
    this.pulse = 0;
    this.initialized = x !== 0 || y !== 0;
  }

  triggerPulse() {
    this.pulse = 1;
  }

  update(targetX, targetY, dt) {
    if (!this.initialized) {
      this.x = targetX;
      this.y = targetY;
      this.initialized = true;
      return;
    }

    const lerp = Math.min(1, dt * 16);
    const nextX = this.x + (targetX - this.x) * lerp;
    const nextY = this.y + (targetY - this.y) * lerp;

    const dx = nextX - this.x;
    const dy = nextY - this.y;
    const step = Math.hypot(dx, dy);

    if (step > 0.05) {
      this.heading = Math.atan2(dy, dx);
      this.angle += step / Math.max(8, this.radius);
      this.distance += step;
    }

    this.x = nextX;
    this.y = nextY;
    this.pulse = Math.max(0, this.pulse - dt * 3.5);
  }

  get revolutions() {
    return this.distance / (2 * Math.PI * this.radius);
  }
}
