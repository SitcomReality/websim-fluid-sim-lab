import { Config } from '../utils/Config.js';

export class ParticleRenderer {
  constructor(canvas, particleSystem) {
    this.canvas = canvas;
    this.particleSystem = particleSystem;
    this.gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    
    if (!this.gl) {
      throw new Error('WebGL not supported');
    }
    
    this.setupWebGL();
  }
  
  setupWebGL() {
    const gl = this.gl;
    
    // Vertex shader
    const vsSource = `
      attribute vec2 a_position;
      attribute float a_static;
      uniform vec2 u_resolution;
      uniform float u_pointSize;
      varying float v_static;
      
      void main() {
        vec2 clipSpace = (a_position / u_resolution) * 2.0 - 1.0;
        gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
        gl_PointSize = u_pointSize;
        v_static = a_static;
      }
    `;
    
    // Fragment shader
    const fsSource = `
      precision mediump float;
      uniform vec3 u_color;
      varying float v_static;
      
      void main() {
        vec2 coord = gl_PointCoord - vec2(0.5);
        float dist = length(coord);
        if (dist > 0.5) discard;
        
        float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
        vec3 color = u_color;
        if (v_static > 0.5) {
          color = vec3(0.5, 0.5, 0.5);
        }
        gl_FragColor = vec4(color, alpha);
      }
    `;
    
    this.program = this.createProgram(vsSource, fsSource);
    
    this.positionBuffer = gl.createBuffer();
    this.staticBuffer = gl.createBuffer();
    this.positionLocation = gl.getAttribLocation(this.program, 'a_position');
    this.staticLocation = gl.getAttribLocation(this.program, 'a_static');
    this.resolutionLocation = gl.getUniformLocation(this.program, 'u_resolution');
    this.pointSizeLocation = gl.getUniformLocation(this.program, 'u_pointSize');
    this.colorLocation = gl.getUniformLocation(this.program, 'u_color');
    
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }
  
  createProgram(vsSource, fsSource) {
    const gl = this.gl;
    
    const vs = this.createShader(gl.VERTEX_SHADER, vsSource);
    const fs = this.createShader(gl.FRAGMENT_SHADER, fsSource);
    
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return null;
    }
    
    return program;
  }
  
  createShader(type, source) {
    const gl = this.gl;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    
    return shader;
  }
  
  render() {
    const gl = this.gl;
    const particles = this.particleSystem.particles;
    
    // Clear
    gl.clearColor(...Config.BACKGROUND_COLOR, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    
    if (particles.length === 0) return;
    
    // Prepare position data
    const positions = new Float32Array(particles.length * 2);
    const statics = new Float32Array(particles.length);
    for (let i = 0; i < particles.length; i++) {
      positions[i * 2] = particles[i].position.x;
      positions[i * 2 + 1] = particles[i].position.y;
      statics[i] = particles[i].isStatic ? 1.0 : 0.0;
    }
    
    gl.useProgram(this.program);
    
    // Upload positions
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this.positionLocation);
    gl.vertexAttribPointer(this.positionLocation, 2, gl.FLOAT, false, 0, 0);

    // Upload static info
    gl.bindBuffer(gl.ARRAY_BUFFER, this.staticBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, statics, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this.staticLocation);
    gl.vertexAttribPointer(this.staticLocation, 1, gl.FLOAT, false, 0, 0);
    
    // Set uniforms
    gl.uniform2f(this.resolutionLocation, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.pointSizeLocation, Config.PARTICLE_RADIUS * 2);
    gl.uniform3fv(this.colorLocation, Config.PARTICLE_COLOR);
    
    // Draw
    gl.drawArrays(gl.POINTS, 0, particles.length);
  }
  
  resize() {
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }
  
  destroy() {
    // Cleanup
  }
}