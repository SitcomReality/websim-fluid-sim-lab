import { Vector2 } from '../utils/Vector2.js';

export class DrainTool {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.particleSystem = particleSystem;
    this.isActive = false;
    this.isDraining = false;
    this.mousePos = { x: 0, y: 0 };
    this.drainRadius = 40;
  }
  
  activate() {
    this.isActive = true;
    
    this.handlePointerDown = (e) => {
      this.isDraining = true;
      this.updateMousePos(e);
    };
    
    this.handlePointerMove = (e) => {
      this.updateMousePos(e);
    };
    
    this.handlePointerUp = () => {
      this.isDraining = false;
    };
    
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('pointercancel', this.handlePointerUp);
  }
  
  deactivate() {
    this.isActive = false;
    this.isDraining = false;
    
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
    if (!this.isDraining) return;
    
    const drainPos = new Vector2(this.mousePos.x, this.mousePos.y);
    const radiusSq = this.drainRadius * this.drainRadius;
    
    // Remove particles within drain radius
    this.particleSystem.particles = this.particleSystem.particles.filter(p => {
      return Vector2.distSq(p.position, drainPos) > radiusSq;
    });
  }
}