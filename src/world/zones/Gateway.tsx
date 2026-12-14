import { useMemo } from 'react'
import { BuildBlocks, type Block } from '../effects/BuildBlocks'
import { LightShaft } from '../effects/LightShaft'
import { useMaterials } from '../materials'
import { world, approach } from '../../state/store'
import { smoothstep } from '../shared'
import { GATEWAY_BLOCKS, FIGURE_ORIGIN } from './gatewayLayout'
import { Zone } from './Zone'

/** Prologue + Chapter 01: the monumental brutalist gateway and its cantilevered courtyard. */
export function Gateway({ shadows }: { shadows: boolean }) {
  const m = useMaterials()

  const cantilevers = useMemo<Block[]>(
    () => [
      { p: [15, 11, -48], s: [4.4, 22, 4.4], d: 0 },
      { p: [23.5, 16.2, -48], s: [17, 1.5, 7.5], d: 0.35, mode: 'extend' },
      { p: [21, 9.2, -57.5], s: [14, 1.2, 6], d: 0.5, mode: 'extend' },
      { p: [30, 8.5, -60], s: [3, 17, 3], d: 0.2 },
      { p: [26, 3.2, -40], s: [10, 6.4, 1.2], d: 0.6 },
      { p: [11, 0.6, -50], s: [10, 1.2, 14], d: 0.1 },
    ],
    [],
  )
  const fins = useMemo<Block[]>(
    () => Array.from({ length: 9 }, (_, i) => ({ p: [-21, 7.5, -26 - i * 4.6] as [number, number, number], s: [0.55, 15, 3.2] as [number, number, number], d: i / 9 })),
    [],
  )
  const plinth = useMemo<Block[]>(() => [{ p: [FIGURE_ORIGIN[0], 0.25, FIGURE_ORIGIN[2]], s: [2.6, 0.5, 2.6], d: 0 }], [])

  const gatewayBuild = () => smoothstep(0.48, 0.95, world.intro)
  const identityBuild = () => approach('identity', 1.1)

  return (
    <Zone center={[0, 10, -40]} radius={60}>
      <BuildBlocks blocks={GATEWAY_BLOCKS} material={m.concrete} build={gatewayBuild} span={0.35} castShadow={shadows} />
      <BuildBlocks blocks={plinth} material={m.obsidian} build={() => smoothstep(0.02, 0.14, world.intro)} />
      <BuildBlocks blocks={cantilevers} material={m.concrete} build={identityBuild} span={0.4} castShadow={shadows} />
      <BuildBlocks blocks={fins} material={m.darkConcrete} build={identityBuild} span={0.5} castShadow={shadows} />
      {/* light pouring through the gateway toward the visitor */}
      <LightShaft from={[0, 27, -44]} to={[0, -1, -10]} radiusTop={1.5} radiusBottom={7} intensity={0.45} />
      <LightShaft from={[18, 40, -40]} to={[14, 0, -52]} radiusTop={0.5} radiusBottom={4} color="#cdd6e6" intensity={0.3} />
      {/* bronze threshold inlay */}
      <mesh position={[0, 1.22, -26.5]} material={m.bronze} receiveShadow>
        <boxGeometry args={[7, 0.04, 0.25]} />
      </mesh>
    </Zone>
  )
}
