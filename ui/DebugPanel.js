export class DebugPanel {
  constructor() {
    this.statsDiv = document.getElementById('stats');
  }
  
  update(stats) {
    this.statsDiv.innerHTML = `
      <div>Particles: ${stats.particles}</div>
      <div>FPS: ${stats.fps}</div>
      <div>Solver: ${stats.solver}</div>
      <div>Renderer: ${stats.renderer}</div>
    `;
  }
}