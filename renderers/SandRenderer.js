export class SandRenderer {
  constructor(canvas, world, cellSize) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.world = world;
    this.cellSize = cellSize;
    
    this.canvas.width = world.cols * cellSize;
    this.canvas.height = world.rows * cellSize;
    
    this.colors = {
      0: [0, 0, 0],        // EMPTY - black
      1: [194, 178, 128],  // SAND - tan
      2: [64, 164, 223],   // WATER - blue
      3: [80, 80, 80],     // WALL - gray
      4: [139, 90, 43],    // OIL - brown
    };
  }
  
  render() {
    const imageData = this.ctx.createImageData(this.canvas.width, this.canvas.height);
    const data = imageData.data;
    
    for (let y = 0; y < this.world.rows; y++) {
      for (let x = 0; x < this.world.cols; x++) {
        const cell = this.world.get(x, y);
        const color = this.colors[cell];
        
        // Add slight variation for non-empty cells
        const variation = cell !== 0 ? (Math.random() - 0.5) * 20 : 0;
        
        for (let dy = 0; dy < this.cellSize; dy++) {
          for (let dx = 0; dx < this.cellSize; dx++) {
            const px = x * this.cellSize + dx;
            const py = y * this.cellSize + dy;
            const i = (py * this.canvas.width + px) * 4;
            
            data[i] = Math.max(0, Math.min(255, color[0] + variation));
            data[i + 1] = Math.max(0, Math.min(255, color[1] + variation));
            data[i + 2] = Math.max(0, Math.min(255, color[2] + variation));
            data[i + 3] = 255;
          }
        }
      }
    }
    
    this.ctx.putImageData(imageData, 0, 0);
  }
}