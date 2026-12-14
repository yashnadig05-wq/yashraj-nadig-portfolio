import * as THREE from 'three'

/** Uniforms shared by every custom shader so they match the scene's fog and time. */
export const shared = {
  uTime: { value: 0 },
  uFogColor: { value: new THREE.Color('#0c0b0a') },
  uFogDensity: { value: 0.02 },
  uPixelRatio: { value: 1 },
  uSkyTop: { value: new THREE.Color('#040405') },
  uSunDir: { value: new THREE.Vector3(0, 0.5, -1).normalize() },
  uSunColor: { value: new THREE.Color('#e9d3a2') },
}

/** GLSL snippet: exp² fog factor from view-space depth (matches THREE.FogExp2). */
export const FOG_GLSL = /* glsl */ `
uniform vec3 uFogColor;
uniform float uFogDensity;
float fogFactor(float depth) {
  float f = 1.0 - exp(-uFogDensity * uFogDensity * depth * depth);
  return clamp(f, 0.0, 1.0);
}
`

export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
