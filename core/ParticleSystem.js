import { Vector2 } from '../utils/Vector2.js';
import { Config } from '../utils/Config.js';

export class Particle {
  constructor(x, y, isStatic = false) {
    this.position = new Vector2(x, y);
    this.velocity = new Vector2(0, 0);
    this.force = new Vector2(0, 0);
    this.predictedPosition = new Vector2(x, y);
    this.density = 0;
    this.pressure = 0;
    this.mass = Config.MASS;
    this.isStatic = isStatic;
  }
}

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.outlets = [];
    this.drains = [];
    this.obstacles = [];
    this.initWallGrid();
  }

  initWallGrid() {
    this.cols = Math.ceil(Config.WIDTH / Config.GRID_RESOLUTION);
    this.rows = Math.ceil(Config.HEIGHT / Config.GRID_RESOLUTION);
    this.wallGrid = new Uint8Array(this.cols * this.rows);
  }
  
  addParticle(x, y, isStatic = false) {
    if (this.particles.length >= Config.MAX_PARTICLES && !isStatic) return;
    this.particles.push(new Particle(x, y, isStatic));
  }
  
  addParticles(x, y, count = 1) {
    for (let i = 0; i < count; i++) {
      const offset = (Math.random() - 0.5) * Config.PARTICLE_RADIUS * 2;
      this.addParticle(x + offset, y + offset);
    }
  }
  
  removeParticle(index) {
    this.particles.splice(index, 1);
  }
  
  clear() {
    this.particles = [];
    this.wallGrid.fill(0);
    this.clearOutlets();
    this.clearDrains();
    this.obstacles.length = 0;
  }

  setWall(x, y, value = 1) {
    const gx = Math.floor(x / Config.GRID_RESOLUTION);
    const gy = Math.floor(y / Config.GRID_RESOLUTION);
    if (gx >= 0 && gx < this.cols && gy >= 0 && gy < this.rows) {
      this.wallGrid[gy * this.cols + gx] = value;
    }
  }

  isWall(x, y) {
    const gx = Math.floor(x / Config.GRID_RESOLUTION);
    const gy = Math.floor(y / Config.GRID_RESOLUTION);
    if (gx >= 0 && gx < this.cols && gy >= 0 && gy < this.rows) {
      return this.wallGrid[gy * this.cols + gx] === 1;
    }
    return false;
  }

  addOutlet(x, y, radius = 16) {
    this.outlets.push({ x, y, radius });
  }

  addDrain(x, y, radius = 16) {
    this.drains.push({ x, y, radius });
  }

  clearOutlets() {
    this.outlets.length = 0;
  }

  clearDrains() {
    this.drains.length = 0;
  }

  addObstacle(obstacle) {
    this.obstacles.push(obstacle);
  }

  removeObstacle(index) {
    this.obstacles.splice(index, 1);
  }
}