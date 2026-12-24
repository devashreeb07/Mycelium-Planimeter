export class InputController {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.isDrawing = false;
    this.drawButton = 0;

    this.onMouseMove = this.onMouseMove.bind(this);
    this.onMouseDown = this.onMouseDown.bind(this);
    this.onMouseUp = this.onMouseUp.bind(this);
    this.onMouseLeave = this.onMouseLeave.bind(this);
    this.onContextMenu = this.onContextMenu.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);

    this.attach();
  }

  attach() {
    this.canvas.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    this.canvas.addEventListener('mouseleave', this.onMouseLeave);
    this.canvas.addEventListener('contextmenu', this.onContextMenu);
    window.addEventListener('keydown', this.onKeyDown);
  }

  detach() {
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.canvas.removeEventListener('mouseleave', this.onMouseLeave);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
    window.removeEventListener('keydown', this.onKeyDown);
  }

  getCanvasCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  onMouseMove(e) {
    const { x, y } = this.getCanvasCoords(e);
    this.callbacks.onPointerMove?.(x, y, this.isDrawing, this.drawButton);
  }

  onMouseDown(e) {
    if (e.button !== 0 && e.button !== 2) return;
    this.isDrawing = true;
    this.drawButton = e.button;
    const { x, y } = this.getCanvasCoords(e);
    this.callbacks.onPointerDown?.(x, y, e.button);
  }

  onMouseUp() {
    if (!this.isDrawing) return;
    this.isDrawing = false;
    this.callbacks.onPointerUp?.();
  }

  onMouseLeave() {
    this.callbacks.onPointerLeave?.();
  }

  onContextMenu(e) {
    e.preventDefault();
  }

  onKeyDown(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
      return;
    }

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        e.preventDefault();
        this.callbacks.onMoveCursor?.(0, -1);
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        e.preventDefault();
        this.callbacks.onMoveCursor?.(0, 1);
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        e.preventDefault();
        this.callbacks.onMoveCursor?.(-1, 0);
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        e.preventDefault();
        this.callbacks.onMoveCursor?.(1, 0);
        break;
      case ' ':
      case 'Enter':
        e.preventDefault();
        this.callbacks.onToggleCell?.();
        break;
      case 'p':
      case 'P':
        this.callbacks.onTogglePause?.();
        break;
      case 'r':
      case 'R':
        this.callbacks.onReset?.();
        break;
      default:
        break;
    }
  }
}
