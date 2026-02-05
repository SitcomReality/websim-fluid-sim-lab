const EMPTY = 0;
const SAND = 1;
const WATER = 2;
const WALL = 3;
const OIL = 4;

export class SandWorld {
  constructor(cols, rows) {
    this.cols = cols;
    this.rows = rows;
    this.grid = new Uint8Array(cols * rows);
    this.nextGrid = new Uint8Array(cols * rows);
  }
  
  set(x, y, material) {
    if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return;
    this.grid[y * this.cols + x] = material;
  }
  
  get(x, y) {
    if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return WALL;
    return this.grid[y * this.cols + x];
  }
  
  setNext(x, y, material) {
    if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return;
    this.nextGrid[y * this.cols + x] = material;
  }
  
  swap(x1, y1, x2, y2) {
    const idx1 = y1 * this.cols + x1;
    const idx2 = y2 * this.cols + x2;
    const temp = this.grid[idx1];
    this.grid[idx1] = this.grid[idx2];
    this.grid[idx2] = temp;
  }
  
  update() {
    // Copy current to next
    this.nextGrid.set(this.grid);
    
    // Process from bottom to top, alternating left-right each frame
    const dir = Math.random() > 0.5 ? 1 : -1;
    
    for (let y = this.rows - 2; y >= 0; y--) {
      const startX = dir > 0 ? 0 : this.cols - 1;
      const endX = dir > 0 ? this.cols : -1;
      
      for (let x = startX; x !== endX; x += dir) {
        const cell = this.get(x, y);
        
        if (cell === SAND) {
          this.updateSand(x, y);
        } else if (cell === WATER) {
          this.updateWater(x, y);
        } else if (cell === OIL) {
          this.updateOil(x, y);
        }
      }
    }
    
    // Swap buffers
    const temp = this.grid;
    this.grid = this.nextGrid;
    this.nextGrid = temp;
  }
  
  updateSand(x, y) {
    const below = this.get(x, y + 1);
    const belowLeft = this.get(x - 1, y + 1);
    const belowRight = this.get(x + 1, y + 1);
    
    if (below === EMPTY || below === WATER || below === OIL) {
      this.setNext(x, y + 1, SAND);
      this.setNext(x, y, below);
    } else if (belowLeft === EMPTY || belowLeft === WATER || belowLeft === OIL) {
      this.setNext(x - 1, y + 1, SAND);
      this.setNext(x, y, belowLeft);
    } else if (belowRight === EMPTY || belowRight === WATER || belowRight === OIL) {
      this.setNext(x + 1, y + 1, SAND);
      this.setNext(x, y, belowRight);
    }
  }
  
  updateWater(x, y) {
    const below = this.get(x, y + 1);
    
    if (below === EMPTY) {
      this.setNext(x, y + 1, WATER);
      this.setNext(x, y, EMPTY);
      return;
    }
    
    // Try to spread horizontally
    const dir = Math.random() > 0.5 ? 1 : -1;
    const side = this.get(x + dir, y);
    const belowSide = this.get(x + dir, y + 1);
    
    if (side === EMPTY) {
      this.setNext(x + dir, y, WATER);
      this.setNext(x, y, EMPTY);
    } else if (belowSide === EMPTY) {
      this.setNext(x + dir, y + 1, WATER);
      this.setNext(x, y, EMPTY);
    }
  }
  
  updateOil(x, y) {
    const below = this.get(x, y + 1);
    
    if (below === EMPTY) {
      this.setNext(x, y + 1, OIL);
      this.setNext(x, y, EMPTY);
      return;
    }
    
    // Oil floats on water
    if (below === WATER) {
      this.setNext(x, y + 1, OIL);
      this.setNext(x, y, WATER);
      return;
    }
    
    // Spread slower than water
    if (Math.random() < 0.5) {
      const dir = Math.random() > 0.5 ? 1 : -1;
      const side = this.get(x + dir, y);
      
      if (side === EMPTY) {
        this.setNext(x + dir, y, OIL);
        this.setNext(x, y, EMPTY);
      }
    }
  }
  
  clear() {
    this.grid.fill(EMPTY);
  }
  
  getCellCount() {
    let count = 0;
    for (let i = 0; i < this.grid.length; i++) {
      if (this.grid[i] !== EMPTY && this.grid[i] !== WALL) count++;
    }
    return count;
  }
}

export { EMPTY, SAND, WATER, WALL, OIL };