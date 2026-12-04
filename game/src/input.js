export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pointer = { x: 0, y: 0, down: false };
    this.navTarget = null;
    this.attached = false;
  }

  attach() {
    if (this.attached) return;
    this.attached = true;

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if ([
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space',
        'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyM', 'KeyP', 'Enter', 'Escape'
      ].includes(code)) {
        e.preventDefault();
      }
      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.pointer.down = false;
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;
      this.pointer.down = true;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;
    });

    window.addEventListener('pointerup', () => {
      this.pointer.down = false;
    });
  }

  isDown(code) {
    return this.keys.has(code);
  }

  axisX() {
    let v = 0;
    if (this.isDown('ArrowLeft') || this.isDown('KeyA')) v -= 1;
    if (this.isDown('ArrowRight') || this.isDown('KeyD')) v += 1;
    return v;
  }

  axisY() {
    let v = 0;
    if (this.isDown('ArrowUp') || this.isDown('KeyW')) v -= 1;
    if (this.isDown('ArrowDown') || this.isDown('KeyS')) v += 1;
    return v;
  }

  setNavTarget(worldX, worldY) {
    this.navTarget = { x: worldX, y: worldY };
  }

  clearNavTarget() {
    this.navTarget = null;
  }
}
