import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { BuildBlocks, type Block } from '../effects/BuildBlocks'
import { useMaterials } from '../materials'
import { approach, world } from '../../state/store'
import { shared, FOG_GLSL } from '../shared'
import { Zone } from './Zone'

const C = new THREE.Vector3(0, 0, -240)
const R = 12
const H = 10
const CORE_Y = 7

/** A filament that carries pulses of light between two points. */
function filamentMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: shared.uTime, uLevel: { value: 0.5 }, uOffset: { value: 0 }, uFogColor: shared.uFogColor, uFogDensity: shared.uFogDensity },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying float vDepth;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uLevel; uniform float uOffset;
      ${FOG_GLSL}
      varying vec2 vUv; varying float vDepth;
      void main(){
        float pulse = pow(fract(vUv.x * 1.5 - uTime * 0.35 + uOffset), 10.0);
        float a = (0.12 + pulse * 1.6) * uLevel * (1.0 - fogFactor(vDepth));
        vec3 col = mix(vec3(0.85, 0.68, 0.4), vec3(1.0, 0.95, 0.85), pulse);
        gl_FragColor = vec4(col * a, a);
      }`,
  })
}

export function Learning({ shadows }: { shadows: boolean }) {
  const m = useMaterials()
  const rings = useRef<THREE.Group>(null)

  const pillars = useMemo(() => {
    return Array.from({ length: 4 }, (_, k) => {
      const a = Math.PI / 4 + (k * Math.PI) / 2
      return new THREE.Vector3(C.x + Math.cos(a) * R, 0, C.z + Math.sin(a) * R)
    })
  }, [])

  const blocks = useMemo<Block[]>(() => pillars.map((p, k) => ({ p: [p.x, H / 2, p.z], s: [1.6, H, 1.6], d: k * 0.15 })), [pillars])

  const caps = useMemo(
    () => pillars.map(() => new THREE.MeshStandardMaterial({ color: '#2a2620', emissive: new THREE.Color('#f3dfb4'), emissiveIntensity: 0.6, roughness: 0.4 })),
    [pillars],
  )

  const filaments = useMemo(() => {
    const core = new THREE.Vector3(C.x, CORE_Y, C.z)
    return pillars.map((p, k) => {
      const top = new THREE.Vector3(p.x, H + 0.3, p.z)
      const mid = top.clone().lerp(core, 0.5).add(new THREE.Vector3(0, 3.5, 0))
      const toCore = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(top, mid, core), 48, 0.05, 6)
      const next = pillars[(k + 1) % 4]
      const nTop = new THREE.Vector3(next.x, H + 0.3, next.z)
      const sag = top.clone().lerp(nTop, 0.5).add(new THREE.Vector3(0, -1.8, 0))
      const toNext = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(top, sag, nTop), 48, 0.035, 6)
      const mat = filamentMaterial()
      mat.uniforms.uOffset.value = k * 0.25
      const mat2 = filamentMaterial()
      mat2.uniforms.uOffset.value = k * 0.25 + 0.5
      return { toCore, toNext, mat, mat2 }
    })
  }, [pillars])

  useFrame((_, dt) => {
    const b = approach('learning', 1.1)
    if (rings.current) {
      rings.current.children.forEach((r, i) => {
        r.rotation.x += dt * (0.08 + i * 0.03)
        r.rotation.y += dt * (0.05 + i * 0.04) * (i % 2 ? -1 : 1)
      })
      rings.current.scale.setScalar(Math.max(0.001, b))
    }
    const active = world.learning
    filaments.forEach((f, k) => {
      const target = active < 0 ? 0.55 : active === k ? 1.6 : 0.18
      const lv = THREE.MathUtils.lerp(f.mat.uniforms.uLevel.value, target * b, 1 - Math.exp(-dt * 5))
      f.mat.uniforms.uLevel.value = lv
      f.mat2.uniforms.uLevel.value = lv * 0.7
      const cap = caps[k]
      cap.emissiveIntensity = THREE.MathUtils.lerp(cap.emissiveIntensity, (active === k ? 4 : active < 0 ? 1.2 : 0.35) * b, 1 - Math.exp(-dt * 5))
    })
  })

  return (
    <Zone center={[C.x, 5, C.z]} radius={30}>
      <mesh position={[C.x, 0.3, C.z]} material={m.darkConcrete} receiveShadow>
        <cylinderGeometry args={[18, 18.4, 0.6, 96]} />
      </mesh>
      <mesh position={[C.x, 0.62, C.z]} material={m.bronze} receiveShadow>
        <torusGeometry args={[14.5, 0.06, 8, 160]} />
      </mesh>
      <BuildBlocks blocks={blocks} material={m.concrete} build={() => approach('learning', 1.1)} span={0.4} castShadow={shadows} />
      {pillars.map((p, k) => (
        <mesh key={k} position={[p.x, H + 0.13, p.z]} material={caps[k]}>
          <boxGeometry args={[1.8, 0.26, 1.8]} />
        </mesh>
      ))}
      <mesh position={[C.x, CORE_Y, C.z]} material={m.obsidian} castShadow={shadows}>
        <sphereGeometry args={[2.1, 64, 32]} />
      </mesh>
      <group ref={rings} position={[C.x, CORE_Y, C.z]}>
        {[3.1, 3.7, 4.3].map((r, i) => (
          <mesh key={r} material={i === 1 ? m.gold : m.bronze} rotation={[i * 0.7, i * 1.1, 0]}>
            <torusGeometry args={[r, 0.05 - i * 0.008, 12, 180]} />
          </mesh>
        ))}
      </group>
      {filaments.map((f, k) => (
        <group key={k}>
          <mesh geometry={f.toCore} material={f.mat} />
          <mesh geometry={f.toNext} material={f.mat2} />
        </group>
      ))}
    </Zone>
  )
}
