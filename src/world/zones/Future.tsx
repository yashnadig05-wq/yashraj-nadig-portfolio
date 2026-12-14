import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { BuildBlocks, type Block } from '../effects/BuildBlocks'
import { LightShaft } from '../effects/LightShaft'
import { useMaterials } from '../materials'
import { approach } from '../../state/store'
import { mulberry32 } from '../../lib/textures'
import { Zone } from './Zone'

const ORIGIN_Z = -600

/**
 * Chapter 08: an unfinished megastructure that keeps extending to the horizon.
 * Nearer towers complete first; the horizon is always still being built.
 */
export function Future({ shadows }: { shadows: boolean }) {
  const m = useMaterials()
  const cranes = useRef<THREE.Group>(null)

  const { towers, slabs, scaffold, lights, craneData, core } = useMemo(() => {
    const rnd = mulberry32(77)
    const towers: Block[] = []
    const slabs: Block[] = []
    const scaffold: Block[] = []
    const lights: Block[] = []
    const craneData: { x: number; y: number; z: number; len: number; rot: number }[] = []

    // central megatower
    const core: Block[] = [{ p: [0, 85, -662], s: [26, 170, 26], d: 0 }]
    for (let l = 0; l < 13; l++) {
      const y = 14 + l * 12
      const side = l % 2 ? 1 : -1
      slabs.push({ p: [side * 19, y, -662 + (l % 3) * 3], s: [16, 1.4, 18], d: 0.2 + l * 0.05, mode: 'extend' })
    }
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        const x = -11 + i * 4.4
        const z = -673 + j * 4.4
        if (rnd() < 0.35) continue
        const h = 8 + rnd() * 34
        scaffold.push({ p: [x, 170 + h / 2, z], s: [0.35, h, 0.35], d: 0.6 + rnd() * 0.4 })
      }
    craneData.push({ x: 4, y: 214, z: -662, len: 46, rot: 0.6 })

    // the city extending to the horizon
    let tries = 0
    while (towers.length < 240 && tries < 2000) {
      tries++
      const x = (rnd() - 0.5) * 560
      const z = ORIGIN_Z - 20 - rnd() * 520
      if (Math.abs(x) < 32 && z > -700) continue // keep the axis open
      if (Math.abs(x) < 14) continue
      const dist = Math.hypot(x, z - ORIGIN_Z) / 560
      const w = 8 + rnd() * 16
      const d = 8 + rnd() * 16
      const h = 14 + Math.pow(rnd(), 1.6) * 150 * (0.5 + dist)
      const delay = Math.min(1, dist * 0.9 + rnd() * 0.1)
      towers.push({ p: [x, h / 2, z], s: [w, h, d], d: delay })
      // unfinished crowns
      if (rnd() < 0.4) {
        const sh = 6 + rnd() * 18
        for (const [dx, dz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]])
          scaffold.push({ p: [x + dx, h + sh / 2, z + dz], s: [0.3, sh, 0.3], d: Math.min(1, delay + 0.05) })
        scaffold.push({ p: [x, h + sh, z - d / 2], s: [w, 0.3, 0.3], d: Math.min(1, delay + 0.08), mode: 'extend' })
      }
      if (rnd() < 0.08 && craneData.length < 12) craneData.push({ x, y: h, z, len: 18 + rnd() * 20, rot: rnd() * Math.PI * 2 })
      // occupied floors — a few warm windows per tower
      const n = Math.floor(rnd() * 6)
      for (let k = 0; k < n; k++) {
        const ly = 3 + rnd() * (h - 6)
        const face = rnd() < 0.5 ? 1 : -1
        lights.push({ p: [x + (rnd() - 0.5) * w * 0.7, ly, z + (d / 2 + 0.06) * face], s: [w * (0.15 + rnd() * 0.3), 0.6, 0.05], d: Math.min(1, delay + 0.1) })
      }
    }
    return { towers, slabs, scaffold, lights, craneData, core }
  }, [])

  const windowMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#000', emissive: new THREE.Color('#ffc37a'), emissiveIntensity: 2.2 }), [])
  const build = () => approach('future', 1.3) * 1.05

  useFrame((_, dt) => {
    if (!cranes.current) return
    cranes.current.children.forEach((c, i) => {
      const jib = c.children[1]
      if (jib) jib.rotation.y += dt * (0.03 + (i % 3) * 0.015) * (i % 2 ? 1 : -1)
      c.visible = build() > 0.6
    })
  })

  return (
    <Zone center={[0, 60, -760]} radius={360}>
      <BuildBlocks blocks={core} material={m.darkConcrete} build={build} span={0.6} castShadow={shadows} />
      <BuildBlocks blocks={slabs} material={m.graphite} build={build} span={0.25} />
      <BuildBlocks blocks={towers} material={m.darkConcrete} build={build} span={0.25} />
      <BuildBlocks blocks={scaffold} material={m.bronze} build={build} span={0.2} receiveShadow={false} />
      <BuildBlocks blocks={lights} material={windowMat} build={build} span={0.2} receiveShadow={false} />
      <group ref={cranes}>
        {craneData.map((c, i) => (
          <group key={i} position={[c.x, c.y, c.z]}>
            <mesh position-y={9} material={m.bronze}>
              <boxGeometry args={[0.7, 18, 0.7]} />
            </mesh>
            <group position-y={18} rotation-y={c.rot}>
              <mesh position-x={c.len / 2 - 6} material={m.bronze}>
                <boxGeometry args={[c.len, 0.6, 0.6]} />
              </mesh>
              <mesh position={[c.len - 8, -6, 0]} material={m.graphite}>
                <boxGeometry args={[0.08, 12, 0.08]} />
              </mesh>
              <mesh position={[c.len - 8, -12.4, 0]} material={m.concrete}>
                <boxGeometry args={[3, 0.8, 1.6]} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
      <LightShaft from={[0, 220, -700]} to={[0, 0, -640]} radiusTop={4} radiusBottom={22} color="#ffcf8a" intensity={0.09} />
    </Zone>
  )
}
