import { Vector2 } from '../utils/Vector2.js';
import { Config } from '../utils/Config.js';

export class WallTool {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.particleSystem = particleSystem;
    this.isActive = false;
    this.isDrawing = false;
    this.mousePos = { x: 0, y: 0 };
  }
  
  activate() {
    this.isActive = true;
    this.handlePointerDown = (e) => {
      this.isDrawing = true;
      this.updateMousePos(e);
      this.placeWall(this.mousePos.x, this.mousePos.y);
    };
    this.handlePointerMove = (e) => {
      if (this.isDrawing) {
        this.updateMousePos(e);
        this.placeWall(this.mousePos.x, this.mousePos.y);
      }
    };
    this.handlePointerUp = () => this.isDrawing = false;

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
  }
  
  deactivate() {
    this.isActive = false;
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
  }

  updateMousePos(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mousePos.x = e.clientX - rect.left;
    this.mousePos.y = e.clientY - rect.top;
  }

  placeWall(x, y) {
    // Add multiple static particles to form a thicker wall
    const radius = Config.PARTICLE_RADIUS;
    this.particleSystem.addParticle(x, y, true);
  }
  
  update(dt) {}
}