import * as THREE from 'three'

/** Deterministic PRNG so procedural textures are identical on every load. */
export function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function valueNoise(size: number, cells: number, rnd: () => number) {
  const grid = Array.from({ length: (cells + 1) * (cells + 1) }, rnd)
  const out = new Float32Array(size * size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const gx = (x / size) * cells
      const gy = (y / size) * cells
      const x0 = Math.floor(gx)
      const y0 = Math.floor(gy)
      const fx = gx - x0
      const fy = gy - y0
      const sx = fx * fx * (3 - 2 * fx)
      const sy = fy * fy * (3 - 2 * fy)
      const i = (xx: number, yy: number) => grid[(yy % cells) * (cells + 1) + (xx % cells)]
      const a = i(x0, y0) + (i(x0 + 1, y0) - i(x0, y0)) * sx
      const b = i(x0, y0 + 1) + (i(x0 + 1, y0 + 1) - i(x0, y0 + 1)) * sx
      out[y * size + x] = a + (b - a) * sy
    }
  return out
}

/**
 * Board-formed concrete: layered value noise, horizontal formwork seams,
 * vertical weather streaks and pitting. Returns albedo + roughness maps.
 */
export function makeConcrete(size = 512, seed = 7, base = 0.55) {
  const rnd = mulberry32(seed)
  const n1 = valueNoise(size, 8, rnd)
  const n2 = valueNoise(size, 32, rnd)
  const n3 = valueNoise(size, 96, rnd)
  const streak = valueNoise(size, 48, rnd)
  const albedo = new Uint8Array(size * size * 4)
  const rough = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    const board = y % (size / 8)
    const seam = board < 2 ? 0.72 : 1
    for (let x = 0; x < size; x++) {
      const i = y * size + x
      const s = streak[Math.floor(y * 0.08) * size + x] // vertical smear
      let v = base + (n1[i] - 0.5) * 0.35 + (n2[i] - 0.5) * 0.18 + (n3[i] - 0.5) * 0.12 - (s - 0.5) * 0.12
      if (rnd() > 0.997) v *= 0.55 // pits
      v *= seam
      const c = Math.max(0, Math.min(255, v * 255))
      albedo.set([c, c * 0.985, c * 0.96, 255], i * 4)
      const r = Math.max(0, Math.min(255, (0.72 + (n2[i] - 0.5) * 0.4 + (1 - seam) * 0.2) * 255))
      rough.set([r, r, r, 255], i * 4)
    }
  }
  const mk = (data: Uint8Array, srgb: boolean) => {
    const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
    t.generateMipmaps = true
    t.minFilter = THREE.LinearMipmapLinearFilter
    t.magFilter = THREE.LinearFilter
    t.anisotropy = 4
    t.needsUpdate = true
    return t
  }
  return { map: mk(albedo, true), roughnessMap: mk(rough, false) }
}

/** Soft radial sprite used for light glows. */
export function makeGlow(size = 128) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.25, 'rgba(255,255,255,0.35)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, size, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
