import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { shared, FOG_GLSL, smoothstep } from '../shared'
import { mulberry32 } from '../../lib/textures'
import { world, approach } from '../../state/store'
import type { Block } from './BuildBlocks'
import { FIGURE_ORIGIN, FIGURE_SCALE } from '../zones/gatewayLayout'

type V3 = [number, number, number]
type Part =
  | { kind: 'ell'; c: V3; r: V3; w: number }
  | { kind: 'cap'; a: V3; b: V3; r: number; w: number }

/**
 * An anonymous standing figure — head slightly bowed, hands in pockets —
 * described as ellipsoids and capsules (metres). Deliberately faceless.
 */
function figureParts(): Part[] {
  const parts: Part[] = [
    { kind: 'ell', c: [0, 1.63, 0.035], r: [0.093, 0.118, 0.105], w: 1 }, // head
    { kind: 'ell', c: [0, 1.72, 0.0], r: [0.12, 0.085, 0.12], w: 0.9 }, // hair volume
    { kind: 'cap', a: [0, 1.46, 0], b: [0, 1.56, 0.025], r: 0.05, w: 0.4 }, // neck
    { kind: 'cap', a: [-0.2, 1.41, 0], b: [0.2, 1.41, 0], r: 0.065, w: 1 }, // shoulders
    { kind: 'ell', c: [0, 1.24, 0], r: [0.18, 0.2, 0.11], w: 2.2 }, // chest (jacket)
    { kind: 'ell', c: [0, 1.02, 0], r: [0.16, 0.16, 0.1], w: 1.6 }, // abdomen
    { kind: 'ell', c: [0, 0.88, 0], r: [0.165, 0.1, 0.105], w: 1 }, // pelvis
  ]
  for (const s of [-1, 1]) {
    parts.push(
      { kind: 'cap', a: [0.22 * s, 1.39, 0], b: [0.26 * s, 1.1, -0.01], r: 0.048, w: 1 },
      { kind: 'cap', a: [0.26 * s, 1.1, -0.01], b: [0.19 * s, 0.9, 0.06], r: 0.042, w: 0.8 },
      { kind: 'cap', a: [0.09 * s, 0.86, 0], b: [0.1 * s, 0.48, 0.01], r: 0.078, w: 1.6 },
      { kind: 'cap', a: [0.1 * s, 0.48, 0.01], b: [0.1 * s, 0.08, -0.01], r: 0.058, w: 1.3 },
      { kind: 'cap', a: [0.1 * s, 0.035, -0.02], b: [0.1 * s, 0.035, 0.15], r: 0.04, w: 0.35 },
    )
  }
  return parts
}

function randomUnit(rnd: () => number, out: THREE.Vector3) {
  const u = rnd() * 2 - 1
  const t = rnd() * Math.PI * 2
  const s = Math.sqrt(1 - u * u)
  return out.set(s * Math.cos(t), u, s * Math.sin(t))
}

function sampleFigure(n: number, rnd: () => number) {
  const parts = figureParts()
  const total = parts.reduce((a, p) => a + p.w, 0)
  const out = new Float32Array(n * 3)
  const v = new THREE.Vector3()
  for (let i = 0; i < n; i++) {
    let pick = rnd() * total
    let part = parts[0]
    for (const p of parts) {
      pick -= p.w
      if (pick <= 0) {
        part = p
        break
      }
    }
    randomUnit(rnd, v)
    let x: number, y: number, z: number
    if (part.kind === 'ell') {
      x = part.c[0] + v.x * part.r[0]
      y = part.c[1] + v.y * part.r[1]
      z = part.c[2] + v.z * part.r[2]
    } else {
      const t = rnd()
      x = part.a[0] + (part.b[0] - part.a[0]) * t + v.x * part.r
      y = part.a[1] + (part.b[1] - part.a[1]) * t + v.y * part.r
      z = part.a[2] + (part.b[2] - part.a[2]) * t + v.z * part.r
    }
    const j = 0.006
    out[i * 3] = FIGURE_ORIGIN[0] + (x + (rnd() - 0.5) * j) * FIGURE_SCALE
    out[i * 3 + 1] = FIGURE_ORIGIN[1] + (y + (rnd() - 0.5) * j) * FIGURE_SCALE
    out[i * 3 + 2] = FIGURE_ORIGIN[2] + (z + (rnd() - 0.5) * j) * FIGURE_SCALE
  }
  return out
}

function sampleBlocks(blocks: Block[], n: number, rnd: () => number) {
  const areas = blocks.map((b) => 2 * (b.s[0] * b.s[1] + b.s[1] * b.s[2] + b.s[0] * b.s[2]))
  const total = areas.reduce((a, b) => a + b, 0)
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    let pick = rnd() * total
    let k = 0
    for (; k < blocks.length - 1; k++) {
      pick -= areas[k]
      if (pick <= 0) break
    }
    const b = blocks[k]
    const axis = Math.floor(rnd() * 3)
    const side = rnd() < 0.5 ? -0.5 : 0.5
    const p = [(rnd() - 0.5) * b.s[0], (rnd() - 0.5) * b.s[1], (rnd() - 0.5) * b.s[2]]
    p[axis] = side * b.s[axis] * 1.01
    out[i * 3] = b.p[0] + p[0]
    out[i * 3 + 1] = b.p[1] + p[1]
    out[i * 3 + 2] = b.p[2] + p[2]
  }
  return out
}

/**
 * Three states per particle: scattered dust → human figure → architecture.
 * `uPhase` runs 0 → 2 across the intro.
 */
export function FigureParticles({ count, blocks }: { count: number; blocks: Block[] }) {
  const { geo, mat } = useMemo(() => {
    const rnd = mulberry32(42)
    const scatter = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 6 + Math.pow(rnd(), 0.6) * 40
      const t = rnd() * Math.PI * 2
      scatter[i * 3] = FIGURE_ORIGIN[0] + Math.cos(t) * r
      scatter[i * 3 + 1] = rnd() * 22 - 2
      scatter[i * 3 + 2] = FIGURE_ORIGIN[2] + Math.sin(t) * r - 6
    }
    const figure = sampleFigure(count, rnd)
    const structure = sampleBlocks(blocks, count, rnd)
    const rand = new Float32Array(count * 4)
    for (let i = 0; i < rand.length; i++) rand[i] = rnd()

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(figure, 3))
    geo.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3))
    geo.setAttribute('aStructure', new THREE.BufferAttribute(structure, 3))
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 4))
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 10, -25), 80)

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPhase: { value: 0 },
        uOpacity: { value: 1 },
        uTime: shared.uTime,
        uPixelRatio: shared.uPixelRatio,
        uFogColor: shared.uFogColor,
        uFogDensity: shared.uFogDensity,
      },
      vertexShader: /* glsl */ `
        uniform float uPhase; uniform float uTime; uniform float uPixelRatio;
        attribute vec3 aScatter; attribute vec3 aStructure; attribute vec4 aRand;
        varying float vGlow; varying float vDepth; varying float vA;
        float e(float t){ return t*t*(3.0-2.0*t); }
        void main(){
          // phase 1: scatter -> figure (staggered)
          float p1 = e(clamp(uPhase * 1.6 - aRand.x * 0.6, 0.0, 1.0));
          vec3 pos = mix(aScatter, position, p1);
          // breathing shimmer while the figure holds
          pos += 0.012 * vec3(sin(uTime*1.7 + aRand.y*40.0), sin(uTime*1.3 + aRand.z*40.0), cos(uTime*1.5 + aRand.w*40.0));
          // phase 2: figure -> architecture, travelling along a swirling arc
          float p2 = e(clamp((uPhase - 1.0) * 1.7 - aRand.y * 0.7, 0.0, 1.0));
          float arc = sin(p2 * 3.14159);
          vec3 swirl = vec3(sin(aRand.z * 6.283 + uTime * 0.6) * 6.0, 7.0 + aRand.w * 10.0, cos(aRand.z * 6.283 + uTime * 0.6) * 6.0 - 6.0);
          pos = mix(pos, aStructure, p2) + swirl * arc;
          vGlow = arc;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vDepth = -mv.z;
          vA = 0.45 + 0.55 * aRand.w;
          float size = mix(0.55, 1.15, aRand.x) * (1.0 + arc * 1.4);
          gl_PointSize = size * uPixelRatio * (34.0 / max(vDepth, 0.5));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        ${FOG_GLSL}
        varying float vGlow; varying float vDepth; varying float vA;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * vA * 0.6 * uOpacity * (1.0 - fogFactor(vDepth) * 0.8);
          vec3 ivory = vec3(0.93, 0.89, 0.81);
          vec3 gold = vec3(0.86, 0.67, 0.36);
          vec3 col = mix(ivory, gold, 0.45 + vGlow * 0.55) * (0.55 + vGlow * 1.2);
          gl_FragColor = vec4(col * a, a);
        }`,
    })
    return { geo, mat }
  }, [count, blocks])

  useFrame(() => {
    const t = world.intro
    mat.uniforms.uPhase.value = smoothstep(0.1, 0.42, t) + smoothstep(0.5, 0.86, t)
    // fade in from the void, settle into a faint shimmer, fade as we leave the prologue
    const fadeIn = smoothstep(0.04, 0.2, t)
    const settle = 1 - smoothstep(0.86, 1, t) * 0.75
    const leave = 1 - approach('identity', 1) * 0.9
    mat.uniforms.uOpacity.value = fadeIn * settle * leave
  })

  return <points geometry={geo} material={mat} renderOrder={7} />
}
