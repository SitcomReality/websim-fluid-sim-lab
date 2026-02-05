import { Vector2 } from '../utils/Vector2.js';

export class OutletTool {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.particleSystem = particleSystem;
    this.isActive = false;
  }
  
  activate() {
    this.isActive = true;
    this.handleClick = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this.particleSystem.addOutlet(x, y);
    };
    this.canvas.addEventListener('pointerdown', this.handleClick);
  }
  
  deactivate() {
    this.isActive = false;
    this.canvas.removeEventListener('pointerdown', this.handleClick);
  }
  
  update(dt) {}
}