export class StreamTool {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.particleSystem = particleSystem;
    this.isActive = false;
    this.isStreaming = false;
    this.mousePos = { x: 0, y: 0 };
    this.spawnTimer = 0;
    this.spawnInterval = 0.016; // ~60 particles per second
  }
  
  activate() {
    this.isActive = true;
    
    this.handlePointerDown = (e) => {
      this.isStreaming = true;
      this.updateMousePos(e);
    };
    
    this.handlePointerMove = (e) => {
      this.updateMousePos(e);
    };
    
    this.handlePointerUp = () => {
      this.isStreaming = false;
    };
    
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('pointercancel', this.handlePointerUp);
  }
  
  deactivate() {
    this.isActive = false;
    this.isStreaming = false;
    
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('pointercancel', this.handlePointerUp);
  }
  
  updateMousePos(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mousePos.x = e.clientX - rect.left;
    this.mousePos.y = e.clientY - rect.top;
  }
  
  update(dt) {
    if (!this.isStreaming) return;
    
    this.spawnTimer += dt;
    
    while (this.spawnTimer >= this.spawnInterval) {
      this.particleSystem.addParticles(this.mousePos.x, this.mousePos.y, 1);
      this.spawnTimer -= this.spawnInterval;
    }
  }
}