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
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Interpolate to draw smooth solid lines
        const dist = Math.hypot(x - this.mousePos.x, y - this.mousePos.y);
        const step = Config.PARTICLE_RADIUS;
        
        if (dist > step) {
          const steps = Math.floor(dist / step);
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            this.placeWall(
              this.mousePos.x + (x - this.mousePos.x) * t,
              this.mousePos.y + (y - this.mousePos.y) * t
            );
          }
        } else {
          this.placeWall(x, y);
        }
        
        this.updateMousePos(e);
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
    // Fill a small area to make drawing feel more natural
    const brushSize = 1;
    for (let i = -brushSize; i <= brushSize; i++) {
      for (let j = -brushSize; j <= brushSize; j++) {
        this.particleSystem.setWall(
          x + i * Config.GRID_RESOLUTION, 
          y + j * Config.GRID_RESOLUTION, 
          1
        );
      }
    }
  }
  
  update(dt) {}
}