import { Vector2 } from '../utils/Vector2.js';
import { Config } from '../utils/Config.js';

export class Particle {
  constructor(x, y) {
    this.position = new Vector2(x, y);
    this.velocity = new Vector2(0, 0);
    this.force = new Vector2(0, 0);
    this.predictedPosition = new Vector2(x, y);
    this.density = 0;
    this.pressure = 0;
    this.mass = Config.MASS;
  }
}

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.obstacles = []; // Walls, drains, outlets
  }
  
  addParticle(x, y) {
    this.particles.push(new Particle(x, y));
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
  }
  
  addObstacle(obstacle) {
    this.obstacles.push(obstacle);
  }
  
  removeObstacle(index) {
    this.obstacles.splice(index, 1);
  }
}