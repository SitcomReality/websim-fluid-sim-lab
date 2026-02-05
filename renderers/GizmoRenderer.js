import { Config } from '../utils/Config.js';

export class GizmoRenderer {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particleSystem = particleSystem;
    this.resize();
  }
  
  resize() {
    // Handle high DPI displays
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.canvas.style.width = window.innerWidth + 'px';
    this.canvas.style.height = window.innerHeight + 'px';
    this.ctx.setTransform(1, 0, 0, 1, 0, 0); // reset any previous scaling
    this.ctx.scale(dpr, dpr);
  }
  
  render() {
    const ctx = this.ctx;
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    ctx.clearRect(0, 0, width, height);

    // Draw Wall Grid
    const res = Config.GRID_RESOLUTION;
    ctx.fillStyle = 'rgba(100, 100, 100, 0.5)';
    for (let y = 0; y < this.particleSystem.rows; y++) {
      for (let x = 0; x < this.particleSystem.cols; x++) {
        if (this.particleSystem.wallGrid[y * this.particleSystem.cols + x] === 1) {
          ctx.fillRect(x * res, y * res, res, res);
        }
      }
    }
    
    // Draw Outlets (Green)
    ctx.strokeStyle = 'rgba(100, 255, 100, 0.8)';
    ctx.lineWidth = 2;
    for (const outlet of this.particleSystem.outlets) {
      ctx.beginPath();
      ctx.arc(outlet.x, outlet.y, outlet.radius, 0, Math.PI * 2);
      ctx.stroke();
      
      // Draw an arrow/spout visual
      ctx.beginPath();
      ctx.moveTo(outlet.x, outlet.y - 5);
      ctx.lineTo(outlet.x, outlet.y + 5);
      ctx.moveTo(outlet.x - 5, outlet.y);
      ctx.lineTo(outlet.x + 5, outlet.y);
      ctx.stroke();
      
      ctx.fillStyle = 'rgba(100, 255, 100, 0.8)';
      ctx.font = '10px monospace';
      ctx.fillText('OUTLET', outlet.x - 18, outlet.y - 14);
    }
    
    // Draw Drains (Red)
    ctx.strokeStyle = 'rgba(255, 100, 100, 0.8)';
    for (const drain of this.particleSystem.drains) {
      ctx.beginPath();
      ctx.arc(drain.x, drain.y, drain.radius, 0, Math.PI * 2);
      ctx.stroke();
      
      // Draw an X
      const r = drain.radius * 0.5;
      ctx.beginPath();
      ctx.moveTo(drain.x - r, drain.y - r);
      ctx.lineTo(drain.x + r, drain.y + r);
      ctx.moveTo(drain.x + r, drain.y - r);
      ctx.lineTo(drain.x - r, drain.y + r);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 100, 100, 0.8)';
      ctx.font = '10px monospace';
      ctx.fillText('DRAIN', drain.x - 15, drain.y - drain.radius - 4);
    }
  }
}