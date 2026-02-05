import { Config } from '../utils/Config.js';
import { SpatialHash } from '../core/SpatialHash.js';
import { Vector2 } from '../utils/Vector2.js';

export class SPHSolver {
  constructor(particleSystem) {
    this.particleSystem = particleSystem;
    this.spatialHash = new SpatialHash();
    this.h = Config.SMOOTHING_RADIUS;
  }
  
  step(dt) {
    const particles = this.particleSystem.particles;
    
    // Build spatial hash
    this.spatialHash.build(particles);
    
    // Calculate densities and pressures
    for (const pi of particles) {
      let density = 0;
      const neighbors = this.spatialHash.getNearby(pi.position.x, pi.position.y, this.h);
      
      for (const pj of neighbors) {
        const r = Vector2.dist(pi.position, pj.position);
        density += pj.mass * this.kernel(r);
      }
      
      pi.density = Math.max(density, Config.REST_DENSITY);
      pi.pressure = Config.PRESSURE_MULTIPLIER * (pi.density - Config.REST_DENSITY);
    }
    
    // Calculate forces
    for (const pi of particles) {
      const neighbors = this.spatialHash.getNearby(pi.position.x, pi.position.y, this.h);
      
      const pressureForce = new Vector2();
      const viscosityForce = new Vector2();
      
      for (const pj of neighbors) {
        if (pi === pj) continue;
        
        const diff = new Vector2(pi.position.x - pj.position.x, pi.position.y - pj.position.y);
        const r = diff.length();
        
        if (r < 0.0001) continue;
        
        // Pressure force
        const pressureGrad = this.gradKernel(r);
        const pressureTerm = (pi.pressure + pj.pressure) / (2 * pj.density);
        pressureForce.add(diff.normalize().scale(-pj.mass * pressureTerm * pressureGrad));
        
        // Viscosity force
        const velDiff = new Vector2(pj.velocity.x - pi.velocity.x, pj.velocity.y - pi.velocity.y);
        const viscLaplacian = this.laplacianKernel(r);
        viscosityForce.add(velDiff.scale(pj.mass / pj.density * viscLaplacian));
      }
      
      viscosityForce.scale(Config.VISCOSITY);
      
      pi.force.set(0, Config.GRAVITY * pi.mass);
      pi.force.add(pressureForce);
      pi.force.add(viscosityForce);
    }
    
    // Integrate
    for (const p of particles) {
      if (p.isStatic) {
        p.velocity.set(0, 0);
        continue;
      }
      p.velocity.add(new Vector2(p.force.x, p.force.y).scale(dt / p.mass));
      p.velocity.scale(Config.DAMPING);
      p.position.add(new Vector2(p.velocity.x, p.velocity.y).scale(dt));
    }
    
    this.handleBoundaries();
  }
  
  kernel(r) {
    if (r >= this.h) return 0;
    const q = 1 - r / this.h;
    return 315 / (64 * Math.PI * Math.pow(this.h, 3)) * q * q * q;
  }
  
  gradKernel(r) {
    if (r >= this.h) return 0;
    const q = 1 - r / this.h;
    return -45 / (Math.PI * Math.pow(this.h, 4)) * q * q;
  }
  
  laplacianKernel(r) {
    if (r >= this.h) return 0;
    return 45 / (Math.PI * Math.pow(this.h, 5)) * (this.h - r);
  }
  
  handleBoundaries() {
    const restitution = 0.3;
    const r = Config.PARTICLE_RADIUS;
    
    for (const p of this.particleSystem.particles) {
      if (p.isStatic) continue;

      if (p.position.y > Config.HEIGHT - r) {
        p.position.y = Config.HEIGHT - r;
        p.velocity.y *= -restitution;
      } else if (p.position.y < r) {
        p.position.y = r;
        p.velocity.y *= -restitution;
      }

      if (p.position.x > Config.WIDTH - r) {
        p.position.x = Config.WIDTH - r;
        p.velocity.x *= -restitution;
      } else if (p.position.x < r) {
        p.position.x = r;
        p.velocity.x *= -restitution;
      }

      // Grid Walls
      if (this.particleSystem.isWall(p.position.x, p.position.y)) {
        const res = Config.GRID_RESOLUTION;
        // Simple ejection
        p.position.y -= res;
        p.velocity.y *= -restitution;
      }
    }
  }
}