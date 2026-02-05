import { SandWorld } from './core/SandWorld.js';
import { SandRenderer } from './renderers/SandRenderer.js';
import { SandTools } from './tools/SandTools.js';
import { DebugPanel } from './ui/DebugPanel.js';

class FallingSandGame {
  constructor() {
    this.canvas = document.getElementById('canvas');
    this.overlay = document.getElementById('overlay');
    
    const cellSize = 3;
    const cols = Math.floor(window.innerWidth / cellSize);
    const rows = Math.floor(window.innerHeight / cellSize);
    
    this.world = new SandWorld(cols, rows);
    this.renderer = new SandRenderer(this.canvas, this.world, cellSize);
    this.tools = new SandTools(this.overlay, this.world);
    this.debugPanel = new DebugPanel();
    
    this.lastTime = performance.now();
    this.setupEventListeners();
    this.animate();
  }
  
  setupEventListeners() {
    document.getElementById('clearBtn').addEventListener('click', () => {
      this.world.clear();
    });
    
    document.getElementById('toggleDebug').addEventListener('click', () => {
      document.getElementById('debug').classList.toggle('hidden');
    });
  }
  
  animate() {
    const currentTime = performance.now();
    const dt = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    
    this.world.update();
    this.renderer.render();
    this.tools.update();
    
    this.debugPanel.update({
      particles: this.world.getCellCount(),
      fps: Math.round(1 / dt),
      solver: 'Cellular Automata',
      renderer: 'Grid',
    });
    
    requestAnimationFrame(() => this.animate());
  }
}

new FallingSandGame();