precision mediump float;

// INPUTS
uniform sampler2D u_image;
uniform vec4 u_blinderLine;
uniform bool u_anomalize;
uniform bool u_achroma;
uniform bool u_enabled;
uniform int u_mode; // 0 = Simulate, 1 = Correct

varying vec2 v_texCoord;

// --- UTILS ---

vec3 convertRgbToXyz(vec3 o) {
  vec3 z = o;
  mat3 matrixRgbXyz = mat3(
    0.4124, 0.3576, 0.1805,
    0.2127, 0.7152, 0.0722,
    0.0193, 0.1192, 0.9505
  );
  z.r = z.r > 0.04045 ? pow(((z.r + 0.055) / 1.055), 2.4) : z.r / 12.92;
  z.g = z.g > 0.04045 ? pow(((z.g + 0.055) / 1.055), 2.4) : z.g / 12.92;
  z.b = z.b > 0.04045 ? pow(((z.b + 0.055) / 1.055), 2.4) : z.b / 12.92;
  return z * matrixRgbXyz;
}

vec3 convertXyzToXyY(vec3 o) {
  float n = o.x + o.y + o.z;
  if (n == 0.0) return vec3(0, 0, o.y);
  return vec3(o.x / n, o.y / n, o.y);
}

vec3 anomalize(vec3 z, vec3 rgb) {
  float v = 1.75;
  float n = v + 1.0;
  return (v * z + rgb) / n;
}

vec3 applyGammaCorrection(vec3 ysz) {
  float gamma = 2.2;
  return vec3(pow(ysz.r, 1.0/gamma), pow(ysz.g, 1.0/gamma), pow(ysz.b, 1.0/gamma));
}

// --- CORE SIMULATION FUNCTIONS ---

vec3 applyAchroma(vec3 rgb) {
  float z = rgb.r * 0.212656 + rgb.g * 0.715158 + rgb.b * 0.072186;
  if (!u_anomalize) z *= 2.0; // exposure
  return vec3(z, z, z);
}

vec3 applyBlinder(vec3 rgb) {
  vec3 c = convertXyzToXyY(convertRgbToXyz(rgb));
  float slope = (c.y - u_blinderLine.y) / (c.x - u_blinderLine.x);
  float yi = c.y - c.x * slope;
  float dx = (u_blinderLine.w - yi) / (slope - u_blinderLine.z);
  float dy = (slope * dx) + yi;
  
  vec3 z = vec3(dx * c.z / dy, c.z, (1.0 - (dx + dy)) * c.z / dy);
  
  float ngx = 0.312713 * c.z / 0.329016;
  float ngz = 0.358271 * c.z / 0.329016;
  
  vec3 d = vec3(ngx - z.x, 0.0, ngz - z.z);
  
  mat3 matrixXyzRgb = mat3(
    3.2407, -1.5373, -0.4986,
    -0.9693, 1.8760, 0.0416,
    0.0556, -0.2040, 1.0571
  );
  
  d = d * matrixXyzRgb;
  z = z * matrixXyzRgb;
  
  float _r = ((z.r < 0.0 ? 0.0 : 1.0) - z.r) / d.r;
  float _g = ((z.g < 0.0 ? 0.0 : 1.0) - z.g) / d.g;
  float _b = ((z.b < 0.0 ? 0.0 : 1.0) - z.b) / d.b;
  
  _r = (_r > 1.0 || _r < 0.0) ? 0.0 : _r;
  _g = (_g > 1.0 || _g < 0.0) ? 0.0 : _g;
  _b = (_b > 1.0 || _b < 0.0) ? 0.0 : _b;
  
  float adjust = max(_r, max(_g, _b));
  z = z + adjust * d;
  
  return applyGammaCorrection(z);
}

// --- MAIN FUNCTION ---

void main() {
  vec4 rgba = texture2D(u_image, v_texCoord);
  vec3 original = rgba.rgb;
  vec3 finalColor = original;

  if (u_enabled) {
    // 1. Calculate SIMULATION (blind view)
    vec3 simulated;
    if (u_achroma) {
      simulated = applyAchroma(original);
    } else {
      simulated = applyBlinder(original);
      if (u_anomalize) simulated = anomalize(simulated, original);
    }

    // 2. Decide Output based on MODE
    if (u_mode == 0) { 
      // MODE 0: SIMULATOR
      finalColor = simulated;
    } 
    else { 
      // MODE 1: CORRECTOR (Daltonization)
      
      // Calculate Error (What is lost)
      vec3 error = original - simulated;
      
      // FIX 1: Clamp error to avoid weird negative values causing black spots
      error = clamp(error, 0.0, 1.0);

      // Shift the error to visible channels
      vec3 correction = vec3(0.0);
      
      // Different shift strategy might be needed for Tritanopia (Blue blind),
      // but the generic Daltonize shift usually works if values are safe.
      correction.r = 0.0; 
      correction.g = error.r * 0.7 + error.g * 0.7; 
      correction.b = error.r * 0.7 + error.b * 1.0;
      
      // FIX 2: Add correction and CLAMP the final result strictly
      finalColor = original + correction;
      finalColor = clamp(finalColor, 0.0, 1.0);
    }
  }

  gl_FragColor = vec4(finalColor, rgba.a);
}