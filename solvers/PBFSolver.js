import { Config } from '../utils/Config.js';
import { SpatialHash } from '../core/SpatialHash.js';
import { Vector2 } from '../utils/Vector2.js';

export class PBFSolver {
  constructor(particleSystem) {
    this.particleSystem = particleSystem;
    this.spatialHash = new SpatialHash();
    this.h = Config.SMOOTHING_RADIUS;
  }
  
  step(dt) {
    const particles = this.particleSystem.particles;
    
    // Apply forces
    for (const p of particles) {
      p.force.set(0, Config.GRAVITY * p.mass);
    }
    
    // Predict positions
    for (const p of particles) {
      if (p.isStatic) {
        p.predictedPosition.set(p.position.x, p.position.y);
        p.velocity.set(0, 0);
        continue;
      }
      p.velocity.add(new Vector2(p.force.x, p.force.y).scale(dt / p.mass));
      p.velocity.scale(Config.DAMPING);
      p.predictedPosition.set(
        p.position.x + p.velocity.x * dt,
        p.position.y + p.velocity.y * dt
      );
    }
    
    // Build spatial hash on predicted positions
    this.spatialHash.build(particles);
    
    // Solver iterations
    for (let iter = 0; iter < Config.PBF_ITERATIONS; iter++) {
      // Calculate lambda (constraint)
      for (const pi of particles) {
        const neighbors = this.spatialHash.getNearby(
          pi.predictedPosition.x,
          pi.predictedPosition.y,
          this.h
        );
        
        let density = 0;
        for (const pj of neighbors) {
          const r = Vector2.dist(pi.predictedPosition, pj.predictedPosition);
          density += this.kernel(r);
        }
        
        pi.density = density;
        const constraint = density / Config.REST_DENSITY - 1;
        
        // Calculate gradient
        let gradientSum = 0;
        for (const pj of neighbors) {
          if (pi === pj) continue;
          const grad = this.gradKernel(pi.predictedPosition, pj.predictedPosition);
          gradientSum += grad.lengthSq();
        }
        
        pi.lambda = -constraint / (gradientSum + Config.EPSILON);
      }
      
      // Calculate position corrections
      for (const pi of particles) {
        if (pi.isStatic) continue;

        const neighbors = this.spatialHash.getNearby(
          pi.predictedPosition.x,
          pi.predictedPosition.y,
          this.h
        );
        
        const delta = new Vector2();
        for (const pj of neighbors) {
          if (pi === pj) continue;
          
          const grad = this.gradKernel(pi.predictedPosition, pj.predictedPosition);
          const scorr = this.scorr(pi.predictedPosition, pj.predictedPosition);
          delta.add(grad.scale((pi.lambda + pj.lambda + scorr) / Config.REST_DENSITY));
        }
        
        pi.predictedPosition.add(delta);
      }
      
      // Rebuild hash
      this.spatialHash.build(particles);
    }
    
    // Update velocities and positions
    for (const p of particles) {
      p.velocity.set(
        (p.predictedPosition.x - p.position.x) / dt,
        (p.predictedPosition.y - p.position.y) / dt
      );
      p.position.set(p.predictedPosition.x, p.predictedPosition.y);
    }
    
    // Boundary conditions
    this.handleBoundaries();
  }
  
  kernel(r) {
    if (r >= this.h) return 0;
    const q = 1 - r / this.h;
    return q * q * q;
  }
  
  gradKernel(pi, pj) {
    const diff = new Vector2(pi.x - pj.x, pi.y - pj.y);
    const r = diff.length();
    
    if (r >= this.h || r < 0.0001) return new Vector2();
    
    const q = 1 - r / this.h;
    const factor = -3 * q * q / (this.h * r);
    return diff.scale(factor);
  }
  
  scorr(pi, pj) {
    const r = Vector2.dist(pi, pj);
    const corr = this.kernel(r) / this.kernel(0.3 * this.h);
    return -0.1 * corr * corr * corr * corr;
  }
  
  handleBoundaries() {
    const restitution = 0.3;
    
    for (const p of this.particleSystem.particles) {
      // Bottom
      if (p.position.y > Config.HEIGHT - Config.PARTICLE_RADIUS) {
        p.position.y = Config.HEIGHT - Config.PARTICLE_RADIUS;
        p.velocity.y *= -restitution;
      }
      
      // Top
      if (p.position.y < Config.PARTICLE_RADIUS) {
        p.position.y = Config.PARTICLE_RADIUS;
        p.velocity.y *= -restitution;
      }
      
      // Right
      if (p.position.x > Config.WIDTH - Config.PARTICLE_RADIUS) {
        p.position.x = Config.WIDTH - Config.PARTICLE_RADIUS;
        p.velocity.x *= -restitution;
      }
      
      // Left
      if (p.position.x < Config.PARTICLE_RADIUS) {
        p.position.x = Config.PARTICLE_RADIUS;
        p.velocity.x *= -restitution;
      }
    }
  }
}