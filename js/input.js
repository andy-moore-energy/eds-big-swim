export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.target = null;
    this.active = false;
    this._bind();
  }

  _toCanvasCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.logicalWidth / rect.width;
    const scaleY = this.canvas.logicalHeight / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  _bind() {
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.target = this._toCanvasCoords(touch.clientX, touch.clientY);
      this.active = true;
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.target = this._toCanvasCoords(touch.clientX, touch.clientY);
    }, { passive: false });

    this.canvas.addEventListener('touchend', (e) => {
      e.preventDefault();
      this.target = null;
      this.active = false;
    }, { passive: false });

    this.canvas.addEventListener('mousedown', (e) => {
      this.target = this._toCanvasCoords(e.clientX, e.clientY);
      this.active = true;
    });

    this.canvas.addEventListener('mousemove', (e) => {
      if (this.active) {
        this.target = this._toCanvasCoords(e.clientX, e.clientY);
      }
    });

    this.canvas.addEventListener('mouseup', () => {
      this.target = null;
      this.active = false;
    });
  }
}
