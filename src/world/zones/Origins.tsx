import { useMemo } from 'react'
import * as THREE from 'three'
import { BuildBlocks, type Block } from '../effects/BuildBlocks'
import { useMaterials } from '../materials'
import { approach } from '../../state/store'
import { shared, FOG_GLSL } from '../shared'
import { mulberry32 } from '../../lib/textures'
import { Zone } from './Zone'

/** Instanced crop blades in furrowed rows, swayed by wind in the vertex shader. */
function Crops({ count }: { count: number }) {
  const { geo, mat, matrices } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.07, 1, 1, 4)
    geo.translate(0, 0.5, 0)
    const mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uTime: shared.uTime, uSun: shared.uSunColor, uFogColor: shared.uFogColor, uFogDensity: shared.uFogDensity, uGrow: { value: 0 } },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uGrow;
        varying float vH; varying float vDepth; varying float vShade;
        void main(){
          vec3 p = position;
          vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float h = p.y;
          p.y *= uGrow;
          float wind = sin(uTime * 1.4 + wp.x * 0.35 + wp.z * 0.22) * 0.5 + sin(uTime * 2.3 + wp.x * 0.9) * 0.2;
          p.x += wind * 0.22 * h * h;
          p.z += wind * 0.08 * h * h;
          vec4 world = modelMatrix * instanceMatrix * vec4(p, 1.0);
          vec4 mv = viewMatrix * world;
          vH = h; vDepth = -mv.z;
          vShade = fract(sin(dot(wp.xz, vec2(12.9, 78.2))) * 4375.5);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uSun;
        ${FOG_GLSL}
        varying float vH; varying float vDepth; varying float vShade;
        void main(){
          vec3 base = vec3(0.06, 0.08, 0.035);
          vec3 tip = mix(vec3(0.2, 0.26, 0.09), vec3(0.42, 0.36, 0.16), vShade);
          vec3 col = mix(base, tip, smoothstep(0.0, 1.0, vH));
          col *= 0.45 + 0.6 * uSun * vH;
          col = mix(col, uFogColor, fogFactor(vDepth));
          gl_FragColor = vec4(col, 1.0);
        }`,
    })
    const rnd = mulberry32(9)
    const matrices: THREE.Matrix4[] = []
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    let i = 0
    while (matrices.length < count && i < count * 4) {
      i++
      const x = -40 + rnd() * 80
      const row = Math.floor(rnd() * 60)
      const z = -70 - row * 0.95 - rnd() * 0.25
      if (x > 2 && x < 11 && z > -96) continue // keep the visitor's path clear
      if (x > -16 && x < 3 && z < -96 && z > -114) continue // foundations
      e.set((rnd() - 0.5) * 0.25, rnd() * Math.PI, (rnd() - 0.5) * 0.25)
      q.setFromEuler(e)
      const s = 0.35 + rnd() * 0.45
      m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(1, s, 1))
      matrices.push(m.clone())
    }
    return { geo, mat, matrices }
  }, [count])

  return (
    <instancedMesh
      args={[geo, mat, matrices.length]}
      frustumCulled={false}
      ref={(mesh) => {
        if (!mesh) return
        matrices.forEach((mm, k) => mesh.setMatrixAt(k, mm))
        mesh.instanceMatrix.needsUpdate = true
        mesh.onBeforeRender = () => {
          mat.uniforms.uGrow.value = 0.05 + 0.95 * approach('origins', 1.2)
        }
      }}
    />
  )
}

/** Chapter 02: warm stone foundations rising from open, furrowed fields. */
export function Origins({ crops, shadows }: { crops: number; shadows: boolean }) {
  const m = useMaterials()
  const soil = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a1d14', roughness: 1, envMapIntensity: 0.2 }), [])
  const foundations = useMemo<Block[]>(
    () => [
      { p: [-6, 0.4, -104], s: [17, 0.8, 12], d: 0 },
      { p: [-7, 1.2, -105.5], s: [12, 0.8, 8.5], d: 0.18 },
      { p: [-8, 2.0, -106.5], s: [7, 0.8, 5], d: 0.34 },
      { p: [-2.2, 5.7, -108], s: [1.3, 7.4, 4.2], d: 0.5 },
      { p: [-12.5, 3.6, -108.5], s: [0.9, 3.2, 0.9], d: 0.62 },
      // dry-stone terrace walls across the land
      { p: [-24, 0.55, -88], s: [26, 1.1, 0.9], d: 0.2, r: 0.08 },
      { p: [22, 0.45, -110], s: [30, 0.9, 0.9], d: 0.3, r: -0.05 },
      { p: [-30, 0.5, -118], s: [0.9, 1, 22], d: 0.4 },
    ],
    [],
  )
  return (
    <Zone center={[0, 0, -98]} radius={50}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, -97]} material={soil} receiveShadow>
        <planeGeometry args={[84, 62]} />
      </mesh>
      <Crops count={crops} />
      <BuildBlocks blocks={foundations} material={m.warmStone} build={() => approach('origins', 1)} span={0.35} castShadow={shadows} />
    </Zone>
  )
}
