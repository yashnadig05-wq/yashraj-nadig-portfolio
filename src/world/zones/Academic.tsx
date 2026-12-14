import { useMemo } from 'react'
import { BuildBlocks, type Block } from '../effects/BuildBlocks'
import { LightShaft } from '../effects/LightShaft'
import { useMaterials } from '../materials'
import { approach } from '../../state/store'
import { Zone } from './Zone'

const STEPS = 16
const RISE = 5 / STEPS
const FLIGHTS = [
  { anchor: 'academic-1', start: -134 },
  { anchor: 'academic-2', start: -156 },
  { anchor: 'academic-3', start: -178 },
]

/** Chapter 03: a monumental terraced staircase; each terrace carries a milestone portal. */
export function Academic({ shadows }: { shadows: boolean }) {
  const m = useMaterials()

  const flights = useMemo(
    () =>
      FLIGHTS.map((f, k) => {
        const base = k * 5
        const steps: Block[] = []
        for (let j = 0; j < STEPS; j++) {
          const top = base + (j + 1) * RISE
          steps.push({ p: [0, top / 2, f.start - j - 0.5], s: [12, top, 1.0], d: j / STEPS })
        }
        const h = base + 5
        const len = k === 2 ? 12 : 6
        const terrace: Block = { p: [0, h / 2, f.start - STEPS - len / 2], s: [12, h, len], d: 1 }
        steps.push(terrace)
        // flanking colonnade
        const cols: Block[] = []
        for (let j = 0; j < 5; j++) {
          const z = f.start - j * 4 - 1
          const top = base + Math.min(STEPS, (j * 4 + 1)) * RISE
          for (const x of [-8, 8]) cols.push({ p: [x, (top + 7) / 2, z], s: [0.9, top + 7, 0.9], d: (j / 5) * 0.8 + (x > 0 ? 0.05 : 0) })
        }
        // portal on the terrace
        const tz = f.start - STEPS - len / 2
        const ph = k === 2 ? 12 : 6
        const pw = k === 2 ? 5.2 : 3.2
        const portal: Block[] = [
          { p: [-pw, h + ph / 2, tz], s: [0.7, ph, 0.7], d: 0.6 },
          { p: [pw, h + ph / 2, tz], s: [0.7, ph, 0.7], d: 0.7 },
          { p: [0, h + ph + 0.35, tz], s: [pw * 2 + 0.7, 0.7, 0.7], d: 0.95, mode: 'drop' },
        ]
        return { anchor: f.anchor, steps, cols, portal, k }
      }),
    [],
  )

  return (
    <Zone center={[0, 8, -168]} radius={50}>
      {flights.map((f) => {
        const build = () => approach(f.anchor, 1.15)
        const portalMat = f.k === 0 ? m.concrete : f.k === 1 ? m.bronze : m.ivoryStone
        return (
          <group key={f.anchor}>
            <BuildBlocks blocks={f.steps} material={m.concrete} build={build} span={0.3} castShadow={shadows} />
            <BuildBlocks blocks={f.cols} material={m.ivoryStone} build={build} span={0.35} castShadow={shadows} />
            <BuildBlocks blocks={f.portal} material={portalMat} build={build} span={0.3} castShadow={shadows} />
          </group>
        )
      })}
      <LightShaft from={[0, 60, -206]} to={[0, 15, -200]} radiusTop={1} radiusBottom={6} color="#f2e6cc" intensity={0.4} />
      {/* the Woxsen portal: a gold inner frame lit from within */}
      <mesh position={[0, 21, -200]} material={m.gold}>
        <boxGeometry args={[9.2, 0.18, 0.4]} />
      </mesh>
      <pointLight position={[0, 19, -196]} color="#ffd9a0" intensity={60} distance={30} decay={1.6} />
    </Zone>
  )
}
