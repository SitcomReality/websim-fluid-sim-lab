export class OutletTool {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.particleSystem = particleSystem;
    this.isActive = false;
  }
  
  activate() {
    this.isActive = true;
    // TODO: Implement outlet placement
  }
  
  deactivate() {
    this.isActive = false;
  }
  
  update(dt) {
    // TODO: Implement outlet spawning
  }
}