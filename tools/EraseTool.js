import { Vector2 } from '../utils/Vector2.js';

export class EraseTool {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.particleSystem = particleSystem;
    this.isActive = false;
    this.isErasing = false;
    this.mousePos = { x: 0, y: 0 };
    this.eraseRadius = 30;
  }
  
  activate() {
    this.isActive = true;
    
    this.handlePointerDown = (e) => {
      this.isErasing = true;
      this.updateMousePos(e);
    };
    
    this.handlePointerMove = (e) => {
      this.updateMousePos(e);
    };
    
    this.handlePointerUp = () => {
      this.isErasing = false;
    };
    
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('pointercancel', this.handlePointerUp);
  }
  
  deactivate() {
    this.isActive = false;
    this.isErasing = false;
    
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('pointercancel', this.handlePointerUp);
  }
  
  updateMousePos(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mousePos.x = e.clientX - rect.left;
    this.mousePos.y = e.clientY - rect.top;
  }
  
  update(dt) {
    if (!this.isErasing) return;
    
    const erasePos = new Vector2(this.mousePos.x, this.mousePos.y);
    const radiusSq = this.eraseRadius * this.eraseRadius;
    
    this.particleSystem.particles = this.particleSystem.particles.filter(p => {
      return Vector2.distSq(p.position, erasePos) > radiusSq;
    });
    
    // TODO: Also erase walls/outlets/drains
  }
}