export const Config = {
  // Simulation
  FIXED_DT: 1/120,
  GRAVITY: 200,
  
  // Particle properties
  PARTICLE_RADIUS: 4,
  REST_DENSITY: 1000,
  MASS: 1,
  
  // PBF settings
  PBF_ITERATIONS: 4,
  EPSILON: 0.001,
  
  // SPH settings
  SMOOTHING_RADIUS: 16,
  PRESSURE_MULTIPLIER: 100,
  VISCOSITY: 0.01,
  
  // Spatial hash
  CELL_SIZE: 20,
  
  // Rendering
  PARTICLE_COLOR: [0.3, 0.6, 1.0],
  BACKGROUND_COLOR: [0.0, 0.0, 0.0],
  
  // World bounds
  WIDTH: window.innerWidth,
  HEIGHT: window.innerHeight,
  DAMPING: 0.99,

  // Wall Grid
  GRID_RESOLUTION: 10,

  // Limits
  MAX_PARTICLES: 2000,
  METABALL_MAX_PARTICLES: 100, // Brute force is slow, keep this low
};