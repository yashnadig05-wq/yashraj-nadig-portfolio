import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MeshReflectorMaterial } from '@react-three/drei'
import { BuildBlocks, type Block } from '../effects/BuildBlocks'
import { LightShaft } from '../effects/LightShaft'
import { useMaterials } from '../materials'
import { approach } from '../../state/store'
import { shared, FOG_GLSL } from '../shared'
import { mulberry32 } from '../../lib/textures'
import { Zone } from './Zone'

const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 24)

/* ------------------------------------------------------------------ *
 * A — YATHI VANA: lotus-petal canopy pavilion on a reflecting pool.
 * ------------------------------------------------------------------ */
export function YathiVana({ reflections, shadows }: { reflections: boolean; shadows: boolean }) {
  const m = useMaterials()
  const C = useMemo(() => new THREE.Vector3(-28, 0, -380), [])
  const petals = useRef<THREE.Group>(null)
  const light = useRef<THREE.PointLight>(null)

  const { columns, hedges, petalGeo, innerGeo } = useMemo(() => {
    const columns: Block[] = []
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2
      columns.push({ p: [C.x + Math.cos(a) * 8, 3.4, C.z + Math.sin(a) * 8], s: [0.55, 6.4, 0.55], d: i / 14 })
    }
    const hedges: Block[] = []
    const rnd = mulberry32(5)
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + rnd() * 0.1
      const r = 20 + rnd() * 4
      if (Math.cos(a) > 0.55 && Math.sin(a) > -0.2) continue // open toward the visitor
      hedges.push({ p: [C.x + Math.cos(a) * r, 0.7, C.z + Math.sin(a) * r], s: [2.4 + rnd() * 2, 1.4 + rnd() * 1.6, 1.6], d: rnd(), r: -a })
    }
    const petalGeo = new THREE.SphereGeometry(7.4, 40, 20, -0.34, 0.68, 0.32, 1.0)
    const innerGeo = new THREE.SphereGeometry(4.6, 32, 16, -0.3, 0.6, 0.2, 0.95)
    return { columns, hedges, petalGeo, innerGeo }
  }, [C])

  useFrame(() => {
    const b = approach('project-vana', 1.2)
    if (petals.current) {
      petals.current.children.forEach((p, i) => {
        const t = THREE.MathUtils.clamp(b * 1.6 - (i % 8) * 0.06 - 0.3, 0, 1)
        p.scale.setScalar(Math.max(0.001, 1 - Math.pow(1 - t, 3)))
      })
    }
    if (light.current) light.current.intensity = 90 * b
  })

  return (
    <Zone center={[C.x, 4, C.z]} radius={30}>
      <mesh position={[C.x, 0.18, C.z]} material={m.ivoryStone} receiveShadow>
        <cylinderGeometry args={[17, 17.4, 0.36, 96]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[C.x, 0.37, C.z]}>
        <circleGeometry args={[16, 96]} />
        {reflections ? (
          <MeshReflectorMaterial resolution={512} blur={[300, 80]} mixBlur={1} mixStrength={6} roughness={0.85} depthScale={1} minDepthThreshold={0.4} maxDepthThreshold={1.2} color="#0a0c0c" metalness={0.6} mirror={0.6} />
        ) : (
          <primitive object={m.water} attach="material" />
        )}
      </mesh>
      <mesh position={[C.x, 0.6, C.z]} material={m.ivoryStone} castShadow={shadows} receiveShadow>
        <cylinderGeometry args={[5.4, 5.8, 0.5, 64]} />
      </mesh>
      <BuildBlocks blocks={columns} material={m.ivoryStone} geometry={CYL} build={() => approach('project-vana', 1.2)} span={0.35} castShadow={shadows} />
      <BuildBlocks blocks={hedges} material={m.foliage} build={() => approach('project-vana', 1.2)} span={0.4} />
      <group ref={petals} position={[C.x, 2.2, C.z]}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={'o' + i} geometry={petalGeo} material={m.ivoryStone} rotation-y={(i / 8) * Math.PI * 2} castShadow={shadows} />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={'i' + i} geometry={innerGeo} material={m.gold} rotation-y={((i + 0.5) / 8) * Math.PI * 2} position-y={1.6} />
        ))}
      </group>
      <mesh position={[C.x, 10.8, C.z]} material={m.gold}>
        <octahedronGeometry args={[0.45, 0]} />
      </mesh>
      <pointLight ref={light} position={[C.x, 3.2, C.z]} color="#ffc57a" intensity={0} distance={45} decay={1.7} />
    </Zone>
  )
}

/* ------------------------------------------------------------------ *
 * B — AERIVA: glass bioreactor columns with luminous algae.
 * ------------------------------------------------------------------ */
function algaeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uTime: shared.uTime, uLevel: { value: 0 }, uSeed: { value: 0 }, uFogColor: shared.uFogColor, uFogDensity: shared.uFogDensity },
    vertexShader: /* glsl */ `
      varying vec3 vP; varying vec3 vN; varying vec3 vV; varying float vDepth;
      void main(){ vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uLevel; uniform float uSeed;
      ${FOG_GLSL}
      varying vec3 vP; varying vec3 vN; varying vec3 vV; varying float vDepth;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float n(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        float ang = atan(vP.z, vP.x);
        float y = vP.y;
        // drifting, irregular algae colonies: three helices warped by noise
        float warp = n(vec2(ang * 2.0 + uSeed, y * 1.3 - uTime * 0.25)) * 2.2;
        float h1 = sin(ang * 2.0 + y * 2.1 - uTime * 0.6 + uSeed + warp);
        float h2 = sin(ang * 3.0 - y * 1.4 + uTime * 0.4 + uSeed * 2.0 + warp * 0.7);
        float h3 = sin(ang * 1.0 + y * 3.3 + uTime * 0.3 + warp * 1.3);
        float strands = smoothstep(0.6, 1.0, h1) * 0.9 + smoothstep(0.75, 1.0, h2) * 0.6 + smoothstep(0.8, 1.0, h3) * 0.5;
        strands *= 0.35 + 1.1 * n(vec2(ang * 5.0 + uSeed, y * 6.0 - uTime * 0.5));
        float specks = step(0.985, h(floor(vec2(ang * 18.0, y * 22.0 - uTime * 1.5))));
        strands += specks * 0.8;
        float rim = pow(1.0 - abs(dot(vN, vV)), 2.0);
        vec3 deep = vec3(0.02, 0.12, 0.04);
        vec3 bright = vec3(0.42, 1.0, 0.3);
        vec3 col = (mix(deep, bright, clamp(strands, 0.0, 1.0)) * 1.25 + vec3(0.03, 0.12, 0.05)) * (0.6 + rim * 0.8) * uLevel;
        col = mix(col, uFogColor, fogFactor(vDepth));
        gl_FragColor = vec4(col, 0.92);
      }`,
  })
}

function Bubbles({ tubes }: { tubes: { x: number; z: number; h: number }[] }) {
  const { geo, mat } = useMemo(() => {
    const per = 70
    const n = per * tubes.length
    const pos = new Float32Array(n * 3)
    const rand = new Float32Array(n * 2)
    const rnd = mulberry32(17)
    tubes.forEach((t, k) => {
      for (let i = 0; i < per; i++) {
        const j = k * per + i
        const a = rnd() * Math.PI * 2
        const r = Math.sqrt(rnd()) * 0.62
        pos[j * 3] = t.x + Math.cos(a) * r
        pos[j * 3 + 1] = t.h
        pos[j * 3 + 2] = t.z + Math.sin(a) * r
        rand[j * 2] = rnd()
        rand[j * 2 + 1] = rnd()
      }
    })
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 2))
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: shared.uTime, uPixelRatio: shared.uPixelRatio, uLevel: { value: 0 } },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uPixelRatio; attribute vec2 aRand; varying float vA;
        void main(){
          vec3 p = position;
          float t = fract(uTime * (0.05 + aRand.x * 0.08) + aRand.y);
          p.y = 1.3 + t * (position.y - 1.6);
          p.x += sin(uTime * 2.0 + aRand.y * 30.0) * 0.03;
          vA = smoothstep(0.0, 0.1, t) * smoothstep(1.0, 0.85, t);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (1.0 + aRand.x * 2.0) * uPixelRatio * (20.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uLevel; varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.2, d) * vA * uLevel * 0.8; gl_FragColor = vec4(vec3(0.75, 1.0, 0.7) * a, a); }`,
    })
    return { geo, mat }
  }, [tubes])
  useFrame(() => (mat.uniforms.uLevel.value = approach('project-aeriva', 1.1)))
  return <points geometry={geo} material={mat} frustumCulled={false} />
}

export function Aeriva({ shadows }: { shadows: boolean }) {
  const m = useMaterials()
  const C = useMemo(() => new THREE.Vector3(26, 0, -412), [])
  const group = useRef<THREE.Group>(null)
  const light = useRef<THREE.PointLight>(null)
  const tubes = useMemo(() => {
    const arr: { x: number; z: number; h: number; r: number }[] = []
    const n = 5
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 0.75 + (i / (n - 1)) * Math.PI * 0.9 // arc facing the visitor
      const mid = i === 2
      arr.push({ x: C.x + Math.cos(a) * (mid ? 0 : 4.2), z: C.z + Math.sin(a) * (mid ? 0 : 4.2), h: mid ? 10 : 6.5 + (i % 2) * 1.2, r: mid ? 1.05 : 0.85 })
    }
    return arr
  }, [C])
  const algae = useMemo(() => tubes.map((_, i) => { const a = algaeMaterial(); a.uniforms.uSeed.value = i * 1.7; return a }), [tubes])

  useFrame(() => {
    const b = approach('project-aeriva', 1.1)
    algae.forEach((a) => (a.uniforms.uLevel.value = b))
    if (group.current) group.current.children.forEach((c, i) => c.scale.set(1, Math.max(0.001, THREE.MathUtils.clamp(b * 1.5 - i * 0.08, 0, 1)), 1))
    if (light.current) light.current.intensity = 70 * b
  })

  return (
    <Zone center={[C.x, 4, C.z]} radius={20}>
      <mesh position={[C.x, 0.3, C.z]} material={m.ivoryStone} receiveShadow castShadow={shadows}>
        <cylinderGeometry args={[7.5, 7.8, 0.6, 96]} />
      </mesh>
      <mesh position={[C.x, 0.62, C.z]} rotation-x={Math.PI / 2} material={m.gold}>
        <torusGeometry args={[7.52, 0.05, 8, 160]} />
      </mesh>
      <group ref={group}>
        {tubes.map((t, i) => (
          <group key={i} position={[t.x, 0.6, t.z]}>
            <mesh position-y={0.6} material={m.ivoryStone} castShadow={shadows}>
              <cylinderGeometry args={[t.r * 1.3, t.r * 1.4, 1.2, 48]} />
            </mesh>
            <mesh position-y={1.2 + (t.h - 1.6) / 2} material={algae[i]}>
              <cylinderGeometry args={[t.r * 0.86, t.r * 0.86, t.h - 1.6, 48, 1]} />
            </mesh>
            <mesh position-y={1.2 + (t.h - 1.2) / 2} material={m.glass}>
              <cylinderGeometry args={[t.r, t.r, t.h - 1.2, 48, 1, true]} />
            </mesh>
            <mesh position-y={1.25} rotation-x={Math.PI / 2} material={m.gold}>
              <torusGeometry args={[t.r * 1.02, 0.06, 8, 64]} />
            </mesh>
            <mesh position-y={t.h + 0.2} material={m.gold}>
              <cylinderGeometry args={[t.r * 1.45, t.r * 0.95, 0.7, 48, 1, true]} />
            </mesh>
            <mesh position-y={t.h + 0.57} material={m.obsidian}>
              <cylinderGeometry args={[t.r * 1.4, t.r * 1.4, 0.06, 48]} />
            </mesh>
          </group>
        ))}
      </group>
      <Bubbles tubes={tubes.map((t) => ({ x: t.x, z: t.z, h: t.h }))} />
      <pointLight ref={light} position={[C.x, 4, C.z + 3]} color="#78ff9a" intensity={0} distance={30} decay={1.8} />
    </Zone>
  )
}

/* ------------------------------------------------------------------ *
 * C — YATHI GLOBAL EXPORTS: seven botanical specimen plinths + trade arcs.
 * ------------------------------------------------------------------ */
const SPICES = [
  { name: 'Byadgi chilli', color: '#8a1a0e', geo: () => new THREE.CapsuleGeometry(0.035, 0.2, 4, 8), scale: [1, 1, 1], lay: true },
  { name: 'Curry leaves', color: '#2c4a1c', geo: () => new THREE.SphereGeometry(0.07, 8, 6), scale: [1.2, 0.15, 0.55], lay: false },
  { name: 'Coriander', color: '#a88e58', geo: () => new THREE.SphereGeometry(0.03, 8, 6), scale: [1, 1, 1], lay: false },
  { name: 'Ashwagandha', color: '#bfa57e', geo: () => new THREE.CylinderGeometry(0.018, 0.012, 0.24, 6), scale: [1, 1, 1], lay: true },
  { name: 'Black pepper', color: '#16110d', geo: () => new THREE.SphereGeometry(0.026, 8, 6), scale: [1, 1, 1], lay: false },
  { name: 'Moringa', color: '#56752a', geo: () => new THREE.SphereGeometry(0.045, 8, 6), scale: [1, 0.2, 0.6], lay: false },
  { name: 'Turmeric', color: '#c27f16', geo: () => new THREE.CylinderGeometry(0.035, 0.03, 0.13, 7), scale: [1, 1, 1], lay: true },
]

function arcMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: shared.uTime, uLevel: { value: 0 }, uOffset: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uLevel; uniform float uOffset; varying vec2 vUv;
      void main(){
        if (vUv.x > uLevel) discard;
        float pulse = pow(fract(vUv.x * 3.0 - uTime * 0.12 + uOffset), 18.0);
        float fade = 1.0 - smoothstep(0.35, 1.0, vUv.x);
        float a = (0.22 + pulse * 2.0) * fade;
        gl_FragColor = vec4(vec3(0.86, 0.68, 0.38) * a, a);
      }`,
  })
}

export function YathiExports({ shadows }: { shadows: boolean }) {
  const m = useMaterials()
  const C = useMemo(() => new THREE.Vector3(-22, 0, -446), [])

  const { plinths, bowls, grains, arcs } = useMemo(() => {
    const rnd = mulberry32(31)
    const plinths: Block[] = []
    const bowls: { x: number; z: number }[] = []
    const facing = Math.atan2(18, 18) // toward the visitor
    SPICES.forEach((_, i) => {
      const a = facing - 1.35 + (i / (SPICES.length - 1)) * 2.7
      const x = C.x + Math.cos(a) * 8
      const z = C.z + Math.sin(a) * 8
      plinths.push({ p: [x, 0.55, z], s: [1.8, 1.1, 1.8], d: i / SPICES.length, r: -a })
      bowls.push({ x, z })
    })
    const grains = SPICES.map((s, i) => {
      const count = 160
      const mats: THREE.Matrix4[] = []
      const q = new THREE.Quaternion()
      const e = new THREE.Euler()
      for (let k = 0; k < count; k++) {
        const a = rnd() * Math.PI * 2
        const r = Math.sqrt(rnd()) * 0.6
        const heap = (1 - r / 0.6) * 0.22 * rnd()
        e.set(s.lay ? Math.PI / 2 + (rnd() - 0.5) * 0.6 : rnd() * 0.6, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.5)
        q.setFromEuler(e)
        const sc = 0.8 + rnd() * 0.5
        mats.push(new THREE.Matrix4().compose(new THREE.Vector3(bowls[i].x + Math.cos(a) * r, 1.32 + heap, bowls[i].z + Math.sin(a) * r), q, new THREE.Vector3(s.scale[0] * sc, s.scale[1] * sc, s.scale[2] * sc)))
      }
      return { geo: s.geo(), mat: new THREE.MeshStandardMaterial({ color: s.color, roughness: 0.75, envMapIntensity: 0.6 }), mats }
    })
    const origin = new THREE.Vector3(C.x, 1.6, C.z)
    const dests = [
      [-320, -900],
      [260, -1050],
      [-520, -620],
      [430, -720],
      [-40, -1250],
      [-200, -1150],
    ]
    const arcs = dests.map(([x, z], i) => {
      const end = new THREE.Vector3(x, 0, z)
      const mid = origin.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 70 + i * 14, 0))
      const geo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(origin, mid, end), 160, 0.09, 6)
      const mat = arcMaterial()
      mat.uniforms.uOffset.value = i * 0.37
      return { geo, mat }
    })
    return { plinths, bowls, grains, arcs }
  }, [C])

  const grainGroup = useRef<THREE.Group>(null)
  useFrame(() => {
    const b = approach('project-exports', 1.1)
    arcs.forEach((a, i) => (a.mat.uniforms.uLevel.value = THREE.MathUtils.clamp(b * 1.6 - 0.5 - i * 0.05, 0, 1)))
    if (grainGroup.current) grainGroup.current.visible = b > 0.55
  })

  return (
    <Zone center={[C.x, 2, C.z]} radius={30}>
      <mesh position={[C.x, 0.08, C.z]} material={m.darkConcrete} receiveShadow>
        <cylinderGeometry args={[12, 12.2, 0.16, 96]} />
      </mesh>
      <BuildBlocks blocks={plinths} material={m.darkConcrete} build={() => approach('project-exports', 1.1)} span={0.3} castShadow={shadows} />
      {bowls.map((b, i) => (
        <mesh key={i} position={[b.x, 1.2, b.z]} material={m.bronze} castShadow={shadows}>
          <cylinderGeometry args={[0.72, 0.6, 0.2, 40]} />
        </mesh>
      ))}
      <group ref={grainGroup}>
        {grains.map((g, i) => (
          <instancedMesh
            key={i}
            args={[g.geo, g.mat, g.mats.length]}
            ref={(mesh) => {
              if (!mesh) return
              g.mats.forEach((mm, k) => mesh.setMatrixAt(k, mm))
              mesh.instanceMatrix.needsUpdate = true
              mesh.computeBoundingSphere()
            }}
          />
        ))}
      </group>
      {arcs.map((a, i) => (
        <mesh key={i} geometry={a.geo} material={a.mat} frustumCulled={false} />
      ))}
      <pointLight position={[C.x + 4, 6, C.z + 4]} color="#ffb070" intensity={40} distance={26} decay={1.8} />
    </Zone>
  )
}

/* ------------------------------------------------------------------ *
 * OTHER WORK: an empty plinth waiting for the next installation.
 * ------------------------------------------------------------------ */
export function NextInstallation() {
  const m = useMaterials()
  const frame = useRef<THREE.LineSegments>(null)
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.4, 2.4, 2.4)), [])
  const lineMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#c9a96a', transparent: true, opacity: 0.8 }), [])
  useFrame((_, dt) => {
    if (!frame.current) return
    frame.current.rotation.y += dt * 0.15
    frame.current.rotation.x += dt * 0.07
    lineMat.opacity = 0.25 + 0.55 * approach('project-other', 1)
  })
  return (
    <Zone center={[10, 2, -472]} radius={10}>
      <mesh position={[10, 0.5, -472]} material={m.obsidian} castShadow receiveShadow>
        <boxGeometry args={[3.2, 1, 3.2]} />
      </mesh>
      <lineSegments ref={frame} geometry={edges} material={lineMat} position={[10, 3.2, -472]} />
      <LightShaft from={[10, 26, -472]} to={[10, 0, -472]} radiusTop={0.4} radiusBottom={2.6} color="#ece6d8" intensity={0.18} />
    </Zone>
  )
}
