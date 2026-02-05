export class WallTool {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.particleSystem = particleSystem;
    this.isActive = false;
  }
  
  activate() {
    this.isActive = true;
    // TODO: Implement wall placement
  }
  
  deactivate() {
    this.isActive = false;
  }
  
  update(dt) {
    // TODO: Implement wall interactions
  }
}