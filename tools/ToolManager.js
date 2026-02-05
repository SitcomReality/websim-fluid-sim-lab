import { StreamTool } from './StreamTool.js';
import { DrainTool } from './DrainTool.js';
import { WallTool } from './WallTool.js';
import { OutletTool } from './OutletTool.js';
import { EraseTool } from './EraseTool.js';

export class ToolManager {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.particleSystem = particleSystem;
    this.currentTool = null;
    
    this.tools = {
      stream: new StreamTool(canvas, particleSystem),
      drain: new DrainTool(canvas, particleSystem),
      wall: new WallTool(canvas, particleSystem),
      outlet: new OutletTool(canvas, particleSystem),
      erase: new EraseTool(canvas, particleSystem),
    };
    
    this.setupToolbar();
    this.setTool('stream');
  }
  
  setupToolbar() {
    const buttons = document.querySelectorAll('#toolbar button');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const toolName = btn.dataset.tool;
        this.setTool(toolName);
        
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }
  
  setTool(name) {
    if (this.currentTool) {
      this.currentTool.deactivate();
    }
    
    this.currentTool = this.tools[name];
    if (this.currentTool) {
      this.currentTool.activate();
    }
  }
  
  update(dt) {
    if (this.currentTool) {
      this.currentTool.update(dt);
    }
  }
}