import fragmentShaderSource from "./shader/colorblind.frag?raw";
import vertexShaderSource from "./shader/rectangle.vert?raw";
import deficiencies from "./deficiencies";


function compileShader(gl, shaderType, shaderSource) {
  const shader = gl.createShader(shaderType);
  gl.shaderSource(shader, shaderSource);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw "Shader compilation failed: " + gl.getShaderInfoLog(shader);
  }

  return shader;
}

export default class Daltonizer {
  constructor(canvas) {
    this.initCanvas(canvas);
  }

  initCanvas(canvas) {
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) throw new Error("WebGL not supported!");

    const program = gl.createProgram();
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    const vert = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    this.gl = gl;
    this.program = program;
    this.canvas = canvas;

    this.texcoordLocation = gl.getAttribLocation(program, "a_texCoord");
    this.resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    this.lineLocation = gl.getUniformLocation(program, "u_blinderLine");
    this.anomLocation = gl.getUniformLocation(program, "u_anomalize");
    this.achromaLocation = gl.getUniformLocation(program, "u_achroma");
    this.enabledLocation = gl.getUniformLocation(program, "u_enabled");
    this.modeLocation = gl.getUniformLocation(program, "u_mode");
  }

  bindSource(image) {
    const gl = this.gl;

    // Create texcoord buffer
    const buffer = (this.texcoordBuffer = gl.createBuffer());
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0,0, 1,0, 0,1, 0,1, 1,0, 1,1]),
      gl.STATIC_DRAW
    );

    // Create texture
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    this.canvas.width = image.videoWidth;
    this.canvas.height = image.videoHeight;

    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);

    this.image = image;
  }

  render(deficiency, enabled = true, mode = 'simulate') {
    const gl = this.gl;
    const program = this.program;
    const image = this.image;

    if (!image) return;

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.enableVertexAttribArray(this.texcoordLocation);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.texcoordBuffer);

    gl.vertexAttribPointer(this.texcoordLocation, 2, gl.FLOAT, false, 0, 0);

    const d = deficiencies[deficiency];

    gl.uniform2f(this.resolutionLocation, gl.canvas.width, gl.canvas.height);
    gl.uniform4fv(this.lineLocation, Object.values(d.blinder));
    gl.uniform1i(this.anomLocation, d.anomalize || false);
    gl.uniform1i(this.achromaLocation, d.achroma || false);
    gl.uniform1i(this.enabledLocation, enabled);
    gl.uniform1i(this.modeLocation, mode === 'correct' ? 1 : 0);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    
  }
}
