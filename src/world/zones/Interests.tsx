import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { BuildBlocks, type Block } from '../effects/BuildBlocks'
import { useMaterials } from '../materials'
import { approach } from '../../state/store'
import { shared, FOG_GLSL } from '../shared'
import { Zone } from './Zone'

const SEGMENTS = 320
const WIDTH = 4.2

/** Build a banked ribbon (a racing line in the sky) along a closed spline. */
function ribbonGeometry(curve: THREE.CatmullRomCurve3, lift = 0) {
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  const up = new THREE.Vector3(0, 1, 0)
  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS
    const p = curve.getPointAt(t)
    const tan = curve.getTangentAt(t)
    const tan2 = curve.getTangentAt(Math.min(1, t + 0.01))
    const turn = new THREE.Vector3().crossVectors(tan, tan2).y // curvature sign → bank
    const side = new THREE.Vector3().crossVectors(tan, up).normalize()
    side.applyAxisAngle(tan, THREE.MathUtils.clamp(turn * 40, -0.45, 0.45))
    const n = new THREE.Vector3().crossVectors(side, tan).normalize()
    for (const s of [-0.5, 0.5]) {
      const v = p.clone().addScaledVector(side, s * WIDTH).addScaledVector(n, lift)
      pos.push(v.x, v.y, v.z)
      uv.push(t, s + 0.5)
    }
    if (i < SEGMENTS) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/** Chapter 05: a sweeping motorsport ribbon carrying light, and a glass gallery for design & architecture. */
export function Interests({ shadows }: { shadows: boolean }) {
  const m = useMaterials()

  const { curve, road, lights, lightMat, supports, fins, caps } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-36, 0.6, -280),
        new THREE.Vector3(-17, 2.6, -293),
        new THREE.Vector3(3, 5.4, -298),
        new THREE.Vector3(20, 6.2, -309),
        new THREE.Vector3(19, 4.2, -326),
        new THREE.Vector3(3, 2.6, -334),
        new THREE.Vector3(-17, 3.8, -330),
        new THREE.Vector3(-30, 6.4, -317),
      ],
      false,
      'centripetal',
    )
    const road = ribbonGeometry(curve)
    const lights = ribbonGeometry(curve, 0.03)
    const lightMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uTime: shared.uTime, uReveal: { value: 0 }, uFogColor: shared.uFogColor, uFogDensity: shared.uFogDensity },
      vertexShader: /* glsl */ `
        varying vec2 vUv; varying float vDepth;
        void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform float uReveal;
        ${FOG_GLSL}
        varying vec2 vUv; varying float vDepth;
        float lane(float y, float c, float w){ return smoothstep(w, 0.0, abs(y - c)); }
        void main(){
          if (vUv.x > uReveal) discard;
          float edge = lane(vUv.y, 0.04, 0.012) + lane(vUv.y, 0.96, 0.012);
          float fwd = pow(fract(vUv.x * 7.0 - uTime * 0.22), 14.0) * lane(vUv.y, 0.3, 0.05);
          float back = pow(fract(-vUv.x * 5.0 - uTime * 0.17 + 0.3), 14.0) * lane(vUv.y, 0.7, 0.05);
          float head = smoothstep(uReveal - 0.02, uReveal, vUv.x) * 2.0;
          vec3 col = vec3(0.79, 0.66, 0.42) * edge * 0.55 + vec3(1.0, 0.95, 0.86) * fwd * 2.2 + vec3(0.9, 0.16, 0.1) * back * 1.6 + vec3(1.0, 0.85, 0.55) * head;
          float f = 1.0 - fogFactor(vDepth);
          gl_FragColor = vec4(col * f, 1.0);
        }`,
    })
    const supports: Block[] = []
    for (let i = 0; i < 18; i++) {
      const t = (i + 0.5) / 18
      const p = curve.getPointAt(t)
      supports.push({ p: [p.x, (p.y - 0.25) / 2, p.z], s: [0.3, Math.max(0.1, p.y - 0.25), 0.3], d: t })
    }
    const fins: Block[] = []
    const caps: Block[] = []
    for (let i = 0; i < 11; i++) {
      const x = -26 + i * 4.2
      const z = -350 - Math.sin(i * 0.55) * 5
      const h = 10 + Math.sin(i * 1.3) * 3
      fins.push({ p: [x, h / 2, z], s: [0.14, h, 6], d: i / 11, r: 0.45 + i * 0.06 })
      caps.push({ p: [x, h + 0.1, z], s: [0.22, 0.2, 6.1], d: i / 11, r: 0.45 + i * 0.06, mode: 'drop' })
    }
    return { curve, road, lights, lightMat, supports, fins, caps }
  }, [])
  void curve

  const asphalt = useMemo(() => new THREE.MeshStandardMaterial({ color: '#121214', roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide, envMapIntensity: 0.9 }), [])

  useFrame(() => {
    const r = approach('interests', 1.2)
    lightMat.uniforms.uReveal.value = r * 1.02
    const tris = Math.floor(SEGMENTS * r) * 6
    road.setDrawRange(0, tris)
  })

  return (
    <Zone center={[0, 4, -312]} radius={45}>
      <mesh geometry={road} material={asphalt} castShadow={shadows} receiveShadow />
      <mesh geometry={lights} material={lightMat} renderOrder={4} />
      <BuildBlocks blocks={supports} material={m.bronze} build={() => approach('interests', 1.2)} span={0.2} castShadow={shadows} />
      <mesh position={[-5, 0.15, -350]} material={m.obsidian} receiveShadow>
        <boxGeometry args={[52, 0.3, 14]} />
      </mesh>
      <BuildBlocks blocks={fins} material={m.glass} build={() => approach('interests', 1)} span={0.3} receiveShadow={false} />
      <BuildBlocks blocks={caps} material={m.bronze} build={() => approach('interests', 1)} span={0.3} />
    </Zone>
  )
}
