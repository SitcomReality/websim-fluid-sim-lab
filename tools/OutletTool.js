import { Vector2 } from '../utils/Vector2.js';

export class OutletTool {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.particleSystem = particleSystem;
    this.isActive = false;
    this.outlets = [];
    this.spawnTimer = 0;
    this.spawnInterval = 0.1;
  }
  
  activate() {
    this.isActive = true;
    this.handleClick = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.outlets.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    };
    this.canvas.addEventListener('pointerdown', this.handleClick);
  }
  
  deactivate() {
    this.isActive = false;
    this.canvas.removeEventListener('pointerdown', this.handleClick);
  }
  
  update(dt) {
    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnInterval) {
      this.outlets.forEach(o => {
        this.particleSystem.addParticles(o.x, o.y, 1);
      });
      this.spawnTimer = 0;
    }
  }
}