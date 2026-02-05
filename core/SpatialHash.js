import { Config } from '../utils/Config.js';

export class SpatialHash {
  constructor() {
    this.cellSize = Config.CELL_SIZE;
    this.grid = new Map();
  }
  
  clear() {
    this.grid.clear();
  }
  
  hash(x, y) {
    const cellX = Math.floor(x / this.cellSize);
    const cellY = Math.floor(y / this.cellSize);
    return `${cellX},${cellY}`;
  }
  
  insert(particle) {
    const key = this.hash(particle.position.x, particle.position.y);
    if (!this.grid.has(key)) {
      this.grid.set(key, []);
    }
    this.grid.get(key).push(particle);
  }
  
  getNearby(x, y, radius) {
    const nearby = [];
    const cellRadius = Math.ceil(radius / this.cellSize);
    const cellX = Math.floor(x / this.cellSize);
    const cellY = Math.floor(y / this.cellSize);
    
    for (let i = -cellRadius; i <= cellRadius; i++) {
      for (let j = -cellRadius; j <= cellRadius; j++) {
        const key = `${cellX + i},${cellY + j}`;
        if (this.grid.has(key)) {
          nearby.push(...this.grid.get(key));
        }
      }
    }
    
    return nearby;
  }
  
  build(particles) {
    this.clear();
    for (const particle of particles) {
      this.insert(particle);
    }
  }
}