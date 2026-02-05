import { SAND, WATER, WALL, OIL, EMPTY } from '../core/SandWorld.js';

export class SandTools {
  constructor(canvas, world) {
    this.canvas = canvas;
    this.world = world;
    this.currentMaterial = SAND;
    this.isDrawing = false;
    this.brushSize = 3;
    
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    
    this.setupEvents();
    this.setupToolbar();
  }
  
  setupToolbar() {
    const buttons = document.querySelectorAll('#toolbar button');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const material = btn.dataset.material;
        this.setMaterial(material);
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }
  
  setMaterial(name) {
    const materials = {
      sand: SAND,
      water: WATER,
      wall: WALL,
      oil: OIL,
      erase: EMPTY,
    };
    this.currentMaterial = materials[name];
  }
  
  setupEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDrawing = true;
      this.draw(e);
    });
    
    this.canvas.addEventListener('pointermove', (e) => {
      if (this.isDrawing) {
        this.draw(e);
      }
    });
    
    this.canvas.addEventListener('pointerup', () => {
      this.isDrawing = false;
    });
    
    this.canvas.addEventListener('pointercancel', () => {
      this.isDrawing = false;
    });
  }
  
  draw(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const cellSize = this.canvas.width / this.world.cols;
    const cellX = Math.floor(x / cellSize);
    const cellY = Math.floor(y / cellSize);
    
    for (let dy = -this.brushSize; dy <= this.brushSize; dy++) {
      for (let dx = -this.brushSize; dx <= this.brushSize; dx++) {
        if (dx * dx + dy * dy <= this.brushSize * this.brushSize) {
          this.world.set(cellX + dx, cellY + dy, this.currentMaterial);
        }
      }
    }
  }
  
  update() {
    // Could render brush cursor here
  }
}