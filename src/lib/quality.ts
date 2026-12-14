export type Tier = 'low' | 'medium' | 'high'

export interface TierSettings {
  dpr: [number, number]
  particles: number
  dust: number
  crops: number
  shadows: boolean
  reflections: boolean
  post: 'full' | 'light' | 'none'
  antialias: boolean
}

export const TIERS: Record<Tier, TierSettings> = {
  high: { dpr: [1, 1.75], particles: 26000, dust: 2600, crops: 14000, shadows: true, reflections: true, post: 'full', antialias: false },
  medium: { dpr: [1, 1.4], particles: 16000, dust: 1500, crops: 8000, shadows: false, reflections: false, post: 'light', antialias: false },
  low: { dpr: [0.8, 1], particles: 7000, dust: 600, crops: 3000, shadows: false, reflections: false, post: 'none', antialias: true },
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** Best-effort initial tier from device signals. PerformanceMonitor refines it live. */
export function detectTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.matchMedia('(pointer: coarse)').matches
  const cores = nav.hardwareConcurrency ?? 4
  const mem = nav.deviceMemory ?? 4
  const small = Math.min(window.innerWidth, window.innerHeight) < 700

  let renderer = ''
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    const ext = gl?.getExtension('WEBGL_debug_renderer_info')
    if (gl && ext) renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
  } catch {
    /* ignore */
  }
  const software = /SwiftShader|llvmpipe|Software|Basic Render/i.test(renderer)

  if (software) return 'low'
  if (mobile || small) return cores >= 8 && mem >= 6 ? 'medium' : 'low'
  if (cores >= 8 && mem >= 8) return 'high'
  return 'medium'
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
