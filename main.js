import { ParticleSystem } from './core/ParticleSystem.js';
import { PBFSolver } from './solvers/PBFSolver.js';
import { SPHSolver } from './solvers/SPHSolver.js';
import { ParticleRenderer } from './renderers/ParticleRenderer.js';
import { MetaballRenderer } from './renderers/MetaballRenderer.js';
import { GizmoRenderer } from './renderers/GizmoRenderer.js';
import { ToolManager } from './tools/ToolManager.js';
import { DebugPanel } from './ui/DebugPanel.js';
import { Config } from './utils/Config.js';

class FluidSimLab {
  constructor() {
    this.canvas = document.getElementById('canvas');
    this.resizeCanvas();
    
    this.particleSystem = new ParticleSystem();
    this.solver = new PBFSolver(this.particleSystem);
    this.renderer = new ParticleRenderer(this.canvas, this.particleSystem);
    this.toolManager = new ToolManager(this.canvas, this.particleSystem);
    this.debugPanel = new DebugPanel();
    
    this.lastTime = performance.now();
    this.accumulator = 0;
    
    this.setupEventListeners();
    this.animate();
  }
  
  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    Config.WIDTH = this.canvas.width;
    Config.HEIGHT = this.canvas.height;
  }
  
  setupEventListeners() {
    window.addEventListener('resize', () => {
      this.resizeCanvas();
      this.renderer.resize();
    });
    
    document.getElementById('clearBtn').addEventListener('click', () => {
      this.particleSystem.clear();
    });
    
    document.getElementById('toggleDebug').addEventListener('click', () => {
      document.getElementById('debug').classList.toggle('hidden');
    });
    
    document.getElementById('solverSelect').addEventListener('change', (e) => {
      const type = e.target.value;
      if (type === 'pbf') {
        this.solver = new PBFSolver(this.particleSystem);
      } else if (type === 'sph') {
        this.solver = new SPHSolver(this.particleSystem);
      }
    });
    
    document.getElementById('rendererSelect').addEventListener('change', (e) => {
      const type = e.target.value;
      this.renderer.destroy();
      if (type === 'particle') {
        this.renderer = new ParticleRenderer(this.canvas, this.particleSystem);
      } else if (type === 'metaball') {
        this.renderer = new MetaballRenderer(this.canvas, this.particleSystem);
      }
    });
  }
  
  update(dt) {
    this.solver.step(dt);
    this.toolManager.update(dt);
  }
  
  animate() {
    const currentTime = performance.now();
    let frameTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    
    // Clamp frame time to avoid spiral of death
    frameTime = Math.min(frameTime, 0.1);
    
    this.accumulator += frameTime;
    
    // Fixed timestep updates
    while (this.accumulator >= Config.FIXED_DT) {
      this.update(Config.FIXED_DT);
      this.accumulator -= Config.FIXED_DT;
    }
    
    // Render
    this.renderer.render();
    
    // Render Gizmos (Walls, Outlets, Drains)
    if (!this.gizmoRenderer) {
      const overlay = document.getElementById('overlay');
      this.gizmoRenderer = new GizmoRenderer(overlay, this.particleSystem);
    }
    this.gizmoRenderer.render();
    
    // Update debug info
    this.debugPanel.update({
      particles: this.particleSystem.particles.length,
      fps: Math.round(1 / frameTime),
      solver: this.solver.constructor.name,
      renderer: this.renderer.constructor.name,
    });
    
    requestAnimationFrame(() => this.animate());
  }
}

new FluidSimLab();