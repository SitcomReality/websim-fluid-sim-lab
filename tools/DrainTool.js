import { Vector2 } from '../utils/Vector2.js';

export class DrainTool {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.particleSystem = particleSystem;
    this.isActive = false;
  }
  
  activate() {
    this.isActive = true;
    
    this.handlePointerDown = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this.particleSystem.addDrain(x, y);
    };
    
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
  }
  
  deactivate() {
    this.isActive = false;
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
  }
  
  update(dt) {}
}