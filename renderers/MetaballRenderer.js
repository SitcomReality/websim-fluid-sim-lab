import { Config } from '../utils/Config.js';

export class MetaballRenderer {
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
    
    const vsSource = `
      attribute vec2 a_position;
      varying vec2 v_position;
      
      void main() {
        gl_Position = vec4(a_position, 0, 1);
        v_position = a_position;
      }
    `;
    
    const fsSource = `
      precision mediump float;
      varying vec2 v_position;
      uniform vec2 u_resolution;
      uniform vec2 u_particles[${Config.MAX_PARTICLES || 2000}];
      uniform int u_particleCount;
      uniform float u_radius;
      uniform vec3 u_color;
      
      void main() {
        vec2 pixelPos = (v_position * 0.5 + 0.5) * u_resolution;
        pixelPos.y = u_resolution.y - pixelPos.y;
        
        float sum = 0.0;
        for (int i = 0; i < ${Config.MAX_PARTICLES || 2000}; i++) {
          if (i >= u_particleCount) break;
          
          vec2 diff = pixelPos - u_particles[i];
          float distSq = dot(diff, diff);
          
          if (distSq < u_radius * u_radius * 4.0) {
            sum += (u_radius * u_radius) / (distSq + 1.0);
          }
        }
        
        float threshold = 1.0;
        if (sum > threshold) {
          float intensity = smoothstep(threshold, threshold * 2.0, sum);
          gl_FragColor = vec4(u_color * (0.8 + 0.2 * intensity), 1.0);
        } else {
          gl_FragColor = vec4(0, 0, 0, 1);
        }
      }
    `;
    
    this.program = this.createProgram(vsSource, fsSource);
    
    const quadVertices = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1
    ]);
    
    this.quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);
    
    this.positionLocation = gl.getAttribLocation(this.program, 'a_position');
    this.resolutionLocation = gl.getUniformLocation(this.program, 'u_resolution');
    this.particlesLocation = gl.getUniformLocation(this.program, 'u_particles');
    this.particleCountLocation = gl.getUniformLocation(this.program, 'u_particleCount');
    this.radiusLocation = gl.getUniformLocation(this.program, 'u_radius');
    this.colorLocation = gl.getUniformLocation(this.program, 'u_color');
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
    
    gl.clearColor(...Config.BACKGROUND_COLOR, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    
    if (particles.length === 0) return;
    
    gl.useProgram(this.program);
    
    // Prepare particle positions
    const maxParticles = Math.min(particles.length, Config.MAX_PARTICLES || 2000);
    const positions = new Float32Array(maxParticles * 2);
    for (let i = 0; i < maxParticles; i++) {
      positions[i * 2] = particles[i].position.x;
      positions[i * 2 + 1] = particles[i].position.y;
    }
    
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    gl.enableVertexAttribArray(this.positionLocation);
    gl.vertexAttribPointer(this.positionLocation, 2, gl.FLOAT, false, 0, 0);
    
    gl.uniform2f(this.resolutionLocation, this.canvas.width, this.canvas.height);
    gl.uniform2fv(this.particlesLocation, positions);
    gl.uniform1i(this.particleCountLocation, maxParticles);
    gl.uniform1f(this.radiusLocation, Config.PARTICLE_RADIUS * 3);
    gl.uniform3fv(this.colorLocation, Config.PARTICLE_COLOR);
    
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  
  resize() {
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }
  
  destroy() {
    // Cleanup
  }
}