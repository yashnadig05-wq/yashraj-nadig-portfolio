import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { BuildBlocks, type Block } from '../effects/BuildBlocks'
import { useMaterials } from '../materials'
import { approach, world } from '../../state/store'
import { Zone } from './Zone'

const C = new THREE.Vector3(0, 0, -528)
const CELL = 3.2
const BEAM = 0.16
const LEVELS = [3, 2, 4, 3, 2, 3, 4]

/** One modular frame tower per capability; the hovered capability lights up. */
export function Skills({ shadows }: { shadows: boolean }) {
  const m = useMaterials()

  const clusters = useMemo(() => {
    const centres: [number, number][] = [[0, 0]]
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6
      centres.push([Math.cos(a) * 11, Math.sin(a) * 11])
    }
    return centres.map(([cx, cz], k) => {
      const beams: Block[] = []
      const levels = LEVELS[k]
      const ox = C.x + cx - CELL
      const oz = C.z + cz - CELL
      for (let l = 0; l < levels; l++) {
        for (let gx = 0; gx < 2; gx++)
          for (let gz = 0; gz < 2; gz++) {
            const x0 = ox + gx * CELL
            const z0 = oz + gz * CELL
            const y0 = 0.4 + l * CELL
            const d = (l / levels) * 0.8 + (gx + gz) * 0.05
            // verticals
            for (const [dx, dz] of [[0, 0], [CELL, 0], [0, CELL], [CELL, CELL]])
              beams.push({ p: [x0 + dx, y0 + CELL / 2, z0 + dz], s: [BEAM, CELL, BEAM], d })
            // horizontals at the top of the cell
            const yt = y0 + CELL
            beams.push({ p: [x0 + CELL / 2, yt, z0], s: [CELL, BEAM, BEAM], d: d + 0.05, mode: 'extend' })
            beams.push({ p: [x0 + CELL / 2, yt, z0 + CELL], s: [CELL, BEAM, BEAM], d: d + 0.05, mode: 'extend' })
            beams.push({ p: [x0, yt, z0 + CELL / 2], s: [BEAM, BEAM, CELL], d: d + 0.08, mode: 'drop' })
            beams.push({ p: [x0 + CELL, yt, z0 + CELL / 2], s: [BEAM, BEAM, CELL], d: d + 0.08, mode: 'drop' })
          }
      }
      const slab: Block[] = [{ p: [C.x + cx, 0.2, C.z + cz], s: [CELL * 2 + 1.2, 0.4, CELL * 2 + 1.2], d: 0 }]
      const mat = m.bronze.clone()
      mat.emissive = new THREE.Color('#e6c17e')
      mat.emissiveIntensity = 0
      return { beams, slab, mat, delay: k * 0.07 }
    })
  }, [m])

  useFrame((_, dt) => {
    const b = approach('skills', 1.1)
    clusters.forEach((c, k) => {
      const target = world.skill === k ? 1.4 : world.skill < 0 ? 0.08 + 0.06 * Math.sin(performance.now() / 900 + k) : 0.02
      c.mat.emissiveIntensity = THREE.MathUtils.lerp(c.mat.emissiveIntensity, target * b, 1 - Math.exp(-dt * 6))
    })
  })

  return (
    <Zone center={[C.x, 6, C.z]} radius={28}>
      <mesh position={[C.x, 0.05, C.z]} material={m.darkConcrete} receiveShadow>
        <cylinderGeometry args={[22, 22, 0.1, 6]} />
      </mesh>
      {clusters.map((c, k) => (
        <group key={k}>
          <BuildBlocks blocks={c.slab} material={m.obsidian} build={() => approach('skills', 1.1) * 1.4 - c.delay} />
          <BuildBlocks blocks={c.beams} material={c.mat} build={() => approach('skills', 1.1) * 1.3 - c.delay} span={0.25} castShadow={shadows} />
        </group>
      ))}
    </Zone>
  )
}
