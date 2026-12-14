import type { Block } from '../effects/BuildBlocks'

/** The monumental gateway the opening particles construct. Shared by the zone and the particle system. */
export const GATEWAY_Z = -30

export const GATEWAY_BLOCKS: Block[] = [
  // stepped approach
  { p: [0, 0.2, -18], s: [26, 0.4, 8], d: 0.0 },
  { p: [0, 0.6, -21], s: [22, 0.4, 6], d: 0.05 },
  { p: [0, 1.0, -24], s: [18, 0.4, 6], d: 0.1 },
  // pylons
  { p: [-6, 14.2, GATEWAY_Z], s: [5, 26.4, 4.2], d: 0.15 },
  { p: [6, 14.2, GATEWAY_Z], s: [5, 26.4, 4.2], d: 0.22 },
  // asymmetric lintel
  { p: [1.4, 28.9, GATEWAY_Z - 0.3], s: [19, 3.2, 5], d: 0.55, mode: 'drop' },
  // inner fins
  { p: [-3.1, 12, GATEWAY_Z + 1.6], s: [0.5, 22, 0.8], d: 0.4 },
  { p: [3.1, 12, GATEWAY_Z + 1.6], s: [0.5, 22, 0.8], d: 0.44 },
  // monolith behind
  { p: [0, 22, -56], s: [3.4, 44, 3.4], d: 0.3 },
  // flanking walls
  { p: [-14, 4, -36], s: [1.6, 8, 22], d: 0.32 },
  { p: [14, 2.5, -27], s: [1.6, 5, 14], d: 0.36 },
]

export const FIGURE_ORIGIN: [number, number, number] = [0, 0.5, -6]
export const FIGURE_SCALE = 1.75
