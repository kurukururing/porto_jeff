// Morph shader for the one particle system: blends formation A (aFrom…) into B (aTo…) by uT.

export const vertexShader = /* glsl */ `
  uniform float uT;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uView;
  uniform float uCamZ;
  uniform float uBase;
  uniform float uFromDoc;
  uniform float uToDoc;
  uniform float uFromKind;
  uniform float uToKind;
  uniform vec3 uPointer; // x, y (world px from the centre), strength
  uniform vec2 uTilt;
  uniform vec3 uPivot;
  uniform vec2 uHi; // highlighted cluster, star
  uniform float uPath;
  uniform float uPixelRatio;

  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec4 aColFrom;
  attribute vec4 aColTo;
  attribute float aMetaFrom;
  attribute float aMetaTo;
  attribute float aSeed;

  varying vec3 vColor;

  // document px (y down) → world; world points pass through
  vec3 world(vec3 p, float doc) {
    return doc > 0.5 ? vec3(p.x, uScroll + uView.y * 0.5 - p.y, p.z + uCamZ - uBase) : p;
  }

  // x: brightness, y: size multiplier for one endpoint
  vec2 role(float kind, float meta) {
    float cluster = floor((meta + 0.5) / 100.0); // +0.5: GLSL division may round c·100 down to c−1
    if (kind == 1.0 && meta >= 0.0 && cluster == uHi.x)
      return vec2(1.6, meta - 100.0 * cluster == uHi.y ? 2.6 : 1.0);
    // star cores are already saturated (additive), so a highlight reads by dimming the other clusters
    if (kind == 1.0 && meta >= 0.0 && uHi.x >= 0.0) return vec2(0.4, 1.0);
    if (kind == 2.0 && meta >= 0.0 && meta > uPath) return vec2(0.25, 1.0);
    return vec2(1.0);
  }

  float hash(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }
  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }

  vec3 rotate(vec3 p, vec2 a) {
    float cx = cos(a.x), sx = sin(a.x), cy = cos(a.y), sy = sin(a.y);
    p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);
    return vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
  }

  void main() {
    vec3 a = world(aFrom, uFromDoc);
    vec3 b = world(aTo, uToDoc);
    float t = clamp((uT - aSeed * 0.35) / 0.65, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);

    vec3 p = mix(a, b, t);
    vec3 q = (aFrom + aTo) * 0.002 + aSeed * 10.0; // raw positions: the flight path must not slide with scroll
    p += (vec3(noise(q), noise(q + 17.0), noise(q + 31.0)) * 2.0 - 1.0) * 80.0 * sin(3.14159265 * t);
    p.xy += vec2(sin(uTime * 0.9 + aSeed * 40.0), cos(uTime * 0.7 + aSeed * 30.0)) * 1.5;

    vec2 d = p.xy - uPointer.xy;
    float r = length(d);
    p.xy += d / max(r, 0.001) * max(0.0, 90.0 - r) * 0.6 * uPointer.z; // 0.6: a soft hollow, not a hard ring at 90 px

    p = rotate(p - uPivot, uTilt) + uPivot;

    vec4 col = mix(aColFrom, aColTo, t);
    vec2 k = mix(role(uFromKind, aMetaFrom), role(uToKind, aMetaTo), t);
    vColor = col.rgb * k.x;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = col.w * k.y * uPixelRatio * 2.0 * uBase / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`

export const fragmentShader = /* glsl */ `
  uniform float uAlpha;
  varying vec3 vColor;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    gl_FragColor = vec4(vColor, (1.0 - smoothstep(0.15, 0.5, r)) * uAlpha);
  }
`
