export class DebugPanel {
  constructor() {
    this.statsDiv = document.getElementById('stats');
  }
  
  update(stats) {
    this.statsDiv.innerHTML = `
      <div>Cells: ${stats.particles}</div>
      <div>FPS: ${stats.fps}</div>
      <div>Engine: ${stats.solver}</div>
      <div>Renderer: ${stats.renderer}</div>
    `;
  }
}