/**
 * One keyframe per [data-anchor] element, IN DOM ORDER.
 * Each keyframe defines where the camera is, what it looks at, and the
 * atmosphere of the world at that point. The rig interpolates between them.
 */
export interface Keyframe {
  name: string
  pos: [number, number, number]
  target: [number, number, number]
  fov: number
  /** Frame the subject left/right of centre so it sits beside the text (−0.3…0.3, + = subject moves right). */
  shift: number
  fog: string // fog + horizon colour
  fogDensity: number
  sky: string // zenith colour
  sun: string
  sunIntensity: number
  sunDir: [number, number, number] // direction the light comes FROM
  hemi: number
  exposure: number
}

const K = (k: Keyframe) => k

export const KEYFRAMES: Keyframe[] = [
  K({ name: 'hero', pos: [0, 2.6, 13], target: [0, 7, -26], fov: 42, shift: 0.12, fog: '#1e1a15', fogDensity: 0.02, sky: '#060608', sun: '#f0d9a8', sunIntensity: 3.2, sunDir: [-0.55, 0.65, 0.35], hemi: 0.42, exposure: 1.1 }),
  K({ name: 'identity', pos: [-8, 3.4, -21], target: [9, 8, -46], fov: 44, shift: 0, fog: '#191c22', fogDensity: 0.018, sky: '#07080b', sun: '#d5ddea', sunIntensity: 3, sunDir: [-0.9, 0.7, 0.45], hemi: 0.42, exposure: 1.1 }),
  K({ name: 'origins', pos: [7, 2.6, -76], target: [-5, 2.2, -102], fov: 46, shift: -0.05, fog: '#3d2814', fogDensity: 0.016, sky: '#140d09', sun: '#ffb469', sunIntensity: 3.8, sunDir: [-1, 0.3, -0.35], hemi: 0.5, exposure: 1.12 }),
  K({ name: 'academic-1', pos: [3.5, 3, -121], target: [0, 6.5, -152], fov: 44, shift: 0.18, fog: '#232a33', fogDensity: 0.013, sky: '#090b0f', sun: '#e6edf6', sunIntensity: 3.4, sunDir: [0.7, 0.9, 0.55], hemi: 0.7, exposure: 1.25 }),
  K({ name: 'academic-2', pos: [3.5, 8.5, -143], target: [0, 12, -174], fov: 44, shift: 0.18, fog: '#252c36', fogDensity: 0.012, sky: '#0a0c10', sun: '#e6edf6', sunIntensity: 3.4, sunDir: [0.7, 0.9, 0.55], hemi: 0.72, exposure: 1.25 }),
  K({ name: 'academic-3', pos: [3.5, 17.5, -166], target: [0, 20, -200], fov: 46, shift: 0.18, fog: '#2b313a', fogDensity: 0.01, sky: '#0b0d12', sun: '#f5e8cc', sunIntensity: 3.6, sunDir: [0.5, 0.8, 0.4], hemi: 0.75, exposure: 1.25 }),
  K({ name: 'learning', pos: [21, 14, -214], target: [-2, 5, -240], fov: 46, shift: 0.02, fog: '#1b1a1d', fogDensity: 0.016, sky: '#060607', sun: '#ece0c8', sunIntensity: 3, sunDir: [0.5, 1, 0.6], hemi: 0.42, exposure: 1.08 }),
  K({ name: 'interests', pos: [-15, 5.5, -283], target: [8, 3.5, -312], fov: 48, shift: 0, fog: '#211a13', fogDensity: 0.016, sky: '#070605', sun: '#f3cb92', sunIntensity: 3, sunDir: [1, 0.55, 0.3], hemi: 0.42, exposure: 1.08 }),
  K({ name: 'project-vana', pos: [-6, 5, -356], target: [-28, 4.5, -380], fov: 44, shift: 0.24, fog: '#2a2014', fogDensity: 0.016, sky: '#080706', sun: '#ffd79c', sunIntensity: 3, sunDir: [0.3, 0.6, 0.6], hemi: 0.45, exposure: 1.1 }),
  K({ name: 'project-aeriva', pos: [8, 5.5, -393], target: [26, 3.2, -412], fov: 42, shift: -0.3, fog: '#0e1d16', fogDensity: 0.02, sky: '#030605', sun: '#d6efe0', sunIntensity: 2.4, sunDir: [-0.4, 0.7, 0.6], hemi: 0.34, exposure: 1.05 }),
  K({ name: 'project-exports', pos: [-3, 6.5, -428], target: [-22, 1.6, -446], fov: 44, shift: 0.24, fog: '#33170b', fogDensity: 0.015, sky: '#0b0503', sun: '#ffa262', sunIntensity: 3.4, sunDir: [0.6, 0.5, 0.5], hemi: 0.42, exposure: 1.1 }),
  K({ name: 'project-other', pos: [1, 3.4, -459], target: [10, 2.4, -472], fov: 42, shift: 0.18, fog: '#151516', fogDensity: 0.02, sky: '#050505', sun: '#ddd4c4', sunIntensity: 2.4, sunDir: [0.3, 1, 0.5], hemi: 0.34, exposure: 1 }),
  K({ name: 'skills', pos: [17, 28, -493], target: [0, 2, -528], fov: 46, shift: 0, fog: '#19191c', fogDensity: 0.01, sky: '#060607', sun: '#efe6d2', sunIntensity: 3.2, sunDir: [0.5, 1, 0.6], hemi: 0.48, exposure: 1.08 }),
  K({ name: 'future', pos: [0, 3, -565], target: [0, 34, -650], fov: 56, shift: 0.08, fog: '#5a3618', fogDensity: 0.0065, sky: '#0d0906', sun: '#ffc077', sunIntensity: 4, sunDir: [0.2, 0.3, -1], hemi: 0.5, exposure: 1.15 }),
  K({ name: 'contact', pos: [0, 74, -330], target: [0, 0, -580], fov: 44, shift: 0.15, fog: '#16130f', fogDensity: 0.005, sky: '#040404', sun: '#dcc9a6', sunIntensity: 2.2, sunDir: [0.2, 0.5, -1], hemi: 0.3, exposure: 0.95 }),
]

/** Intro path: from deep in the void to the hero framing. */
export const INTRO = {
  start: { pos: [0, 4, 70] as [number, number, number], target: [0, 6, -30] as [number, number, number] },
  close: { pos: [0.6, 2.1, 3.2] as [number, number, number], target: [0, 2.2, -6] as [number, number, number] },
}
