// Custom GLSL used across the experience:
//  · atmospheric scattering shells (Rayleigh-style fresnel glow)
//  · photovoltaic wave shader (energy waves sweeping solar skin)
//  · fbm volumetric fog / cloud sheets (soft, eroded layer edges)
//  · volumetric light-shaft cones
//  · radial motion-blur pass (post-processing Effect)

export const NOISE_GLSL = /* glsl */ `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float noise(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p){
    float v = 0.0; float a = 0.55;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for(int i = 0; i < 5; i++){
      v += a * noise(p);
      p = rot * p * 2.03 + vec2(17.3, 9.1);
      a *= 0.55;
    }
    return v;
  }
`

/* ---------------- Atmospheric scattering ---------------- */
export const atmosphereVert = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main(){
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`
export const atmosphereFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunDir;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main(){
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    // Back-side halo: classic fresnel falloff around the limb.
    float rim = pow(clamp(0.72 - dot(normalize(vNormal), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 3.2);
    // Rayleigh-ish asymmetry: boost the sunward limb, cool the night side.
    float sunAmt = clamp(dot(normalize(vWorldNormal), normalize(uSunDir)) * 0.5 + 0.55, 0.15, 1.35);
    vec3 col = uColor * rim * uIntensity * sunAmt;
    gl_FragColor = vec4(col, 1.0);
  }
`
export const atmosphereRimFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunDir;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main(){
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - abs(dot(normalize(vWorldNormal), viewDir)), 3.4);
    float sunAmt = clamp(dot(normalize(vWorldNormal), normalize(uSunDir)) * 0.5 + 0.6, 0.2, 1.3);
    gl_FragColor = vec4(uColor * fres * uIntensity * sunAmt, fres);
  }
`

/* ---------------- Wave shader: solar skin ---------------- */
export const solarVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  void main(){
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`
export const solarFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform float uWaveStrength;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  ${NOISE_GLSL}
  void main(){
    vec2 cell = vec2(26.0, 11.0);
    vec2 grid = abs(fract(vUv * cell) - 0.5);
    float line = smoothstep(0.46, 0.5, max(grid.x, grid.y));
    vec2 cellUv = fract(vUv * cell);
    float cellShade = 0.9 + 0.2 * noise(cellUv * 3.0 + floor(vUv * cell));
    vec3 base = mix(vec3(0.015, 0.06, 0.22), vec3(0.03, 0.12, 0.38), cellShade);
    base = mix(base, vec3(0.05, 0.22, 0.45), line * 0.35);
    // Travelling energy waves sweep the panel skin.
    float wave1 = sin(vUv.x * 34.0 - uTime * 2.6 + sin(vUv.y * 9.0 + uTime * 0.8) * 1.6);
    float pulse = smoothstep(0.86, 1.0, wave1) * uWaveStrength;
    float wave2 = sin((vUv.x + vUv.y) * 18.0 - uTime * 1.4);
    float pulse2 = smoothstep(0.9, 1.0, wave2) * uWaveStrength * 0.5;
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - abs(dot(normalize(vNormalW), viewDir)), 2.2);
    float sunAmt = clamp(dot(normalize(vNormalW), normalize(uSunDir)) * 0.5 + 0.55, 0.25, 1.25);
    // Glinting bus-bars between cells.
    float busbar = smoothstep(0.02, 0.0, abs(fract(vUv.x * cell.x) - 0.5) - 0.44);
    vec3 col = base * sunAmt * 1.35;
    col += vec3(0.15, 0.55, 0.75) * pulse * 1.6;      // cyan energy wave
    col += vec3(0.45, 0.25, 0.85) * pulse2 * 0.9;     // violet counter-wave
    col += vec3(0.35, 0.65, 0.9) * fres * 0.55;       // sheen
    col += vec3(0.5, 0.7, 0.9) * busbar * 0.18;
    gl_FragColor = vec4(col, 1.0);
  }
`

/* ------------- Layered volumetric fog / cloud sheets ------------- */
export const fogSheetVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main(){
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`
export const fogSheetFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uScale;
  uniform float uThreshold;
  uniform vec2 uDrift;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  ${NOISE_GLSL}
  void main(){
    vec2 p = vUv * uScale + uDrift * uTime;
    float n = fbm(p);
    float n2 = fbm(p * 2.7 - uDrift * uTime * 1.7);
    float density = smoothstep(uThreshold, uThreshold + 0.45, n * 0.72 + n2 * 0.38);
    // Erode the sheet edges so layers dissolve into the scene.
    vec2 edge = smoothstep(0.0, 0.22, vUv) * smoothstep(1.0, 0.78, vUv);
    float edgeFade = edge.x * edge.y;
    // Fade when the camera gets too close (avoid hard slicing).
    float camDist = length(cameraPosition - vWorldPos);
    float nearFade = smoothstep(2.0, 9.0, camDist);
    float a = density * edgeFade * nearFade * uOpacity;
    gl_FragColor = vec4(uColor, a);
  }
`

/* ---------------- Volumetric light-shaft cones ---------------- */
export const shaftVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  void main(){
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`
export const shaftFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  ${NOISE_GLSL}
  void main(){
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    // Soft silhouette: looking through the cone's middle is densest.
    float rim = abs(dot(normalize(vNormalW), viewDir));
    float body = pow(rim, 1.6);
    float vertical = pow(vUv.y, 1.8) * smoothstep(0.0, 0.25, vUv.y);
    float streaks = 0.75 + 0.25 * noise(vec2(vUv.x * 14.0, vUv.y * 3.0 - uTime * 0.35));
    float a = body * vertical * streaks * uIntensity;
    gl_FragColor = vec4(uColor * a, a);
  }
`

/* ---------------- Rain streak shader ---------------- */
export const rainVert = /* glsl */ `
  attribute float aEnd;      // 0 = head, 1 = tail
  attribute vec3 aSeed;      // xz = spawn origin, y = phase
  uniform float uTime;
  uniform float uHeight;
  uniform float uSpeed;
  uniform vec3 uSize;
  uniform vec2 uWind;
  varying float vFade;
  void main(){
    float fall = fract(aSeed.y + uTime * uSpeed * (0.75 + aSeed.x * 0.31));
    float y = uHeight * (1.0 - fall);
    vec3 pos = vec3(aSeed.x * uSize.x - uSize.x * 0.5, 0.0, aSeed.z * uSize.z - uSize.z * 0.5);
    pos.x += uWind.x * fall * 4.0 + uWind.x * aEnd * 0.16;
    pos.z += uWind.y * fall * 4.0 + uWind.y * aEnd * 0.16;
    pos.y = y - aEnd * 0.55;
    vFade = sin(fall * 3.14159); // fade in/out over the fall cycle
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`
export const rainFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vFade;
  void main(){
    gl_FragColor = vec4(uColor, vFade * uOpacity);
  }
`

/* ---------------- Radial motion-blur pass ----------------
   Samples the input buffer along the vector from screen centre,
   resembling camera dolly motion blur. Strength is driven live
   from smoothed scroll velocity. */
export const motionBlurFrag = /* glsl */ `
  uniform float uAmount;
  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
    vec2 radial = uv - vec2(0.5);
    vec4 col = inputColor;
    col += texture2D(inputBuffer, uv + radial * uAmount * 0.30);
    col += texture2D(inputBuffer, uv + radial * uAmount * 0.60);
    col += texture2D(inputBuffer, uv + radial * uAmount * 0.85);
    col += texture2D(inputBuffer, uv - radial * uAmount * 0.35);
    col += texture2D(inputBuffer, uv - radial * uAmount * 0.70);
    outputColor = col / 6.0;
  }
`
