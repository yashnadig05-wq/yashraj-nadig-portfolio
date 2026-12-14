import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

export interface Block {
  p: [number, number, number] // centre (fully built)
  s: [number, number, number] // size
  d?: number // build delay 0..1 within the zone's build progress
  r?: number // rotation about Y (radians)
  mode?: 'rise' | 'drop' | 'extend' // how the block is assembled
}

const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3()
const ease = (t: number) => 1 - Math.pow(1 - t, 3)
const BOX = new THREE.BoxGeometry(1, 1, 1)

/**
 * Instanced architectural blocks that assemble themselves as `build()` goes 0 → 1.
 * Matrices are only rewritten when the build value actually changes.
 */
export function BuildBlocks({
  blocks,
  material,
  build,
  span = 0.3,
  castShadow = false,
  receiveShadow = true,
  geometry = BOX,
}: {
  blocks: Block[]
  material: THREE.Material
  build: () => number
  span?: number
  castShadow?: boolean
  receiveShadow?: boolean
  geometry?: THREE.BufferGeometry
}) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const last = useRef(-1)
  const count = blocks.length

  const write = (b: number) => {
    const mesh = ref.current
    if (!mesh) return
    for (let i = 0; i < count; i++) {
      const k = blocks[i]
      const d = (k.d ?? 0) * (1 - span)
      const t = ease(Math.min(1, Math.max(0, (b - d) / span)))
      const mode = k.mode ?? 'rise'
      _e.set(0, k.r ?? 0, 0)
      _q.setFromEuler(_e)
      if (t <= 0.0001) {
        _s.set(0.0001, 0.0001, 0.0001)
        _p.set(k.p[0], -50, k.p[2])
      } else if (mode === 'rise') {
        _s.set(k.s[0], Math.max(0.0001, k.s[1] * t), k.s[2])
        _p.set(k.p[0], k.p[1] - (k.s[1] * (1 - t)) / 2, k.p[2])
      } else if (mode === 'drop') {
        _s.set(k.s[0], k.s[1], k.s[2])
        _p.set(k.p[0], k.p[1] + (1 - t) * 14, k.p[2])
      } else {
        // extend along local X (cantilevers)
        _s.set(Math.max(0.0001, k.s[0] * t), k.s[1], k.s[2])
        _p.set(k.p[0] - (k.s[0] * (1 - t)) / 2, k.p[1], k.p[2])
      }
      _m.compose(_p, _q, _s)
      mesh.setMatrixAt(i, _m)
    }
    mesh.instanceMatrix.needsUpdate = true
  }

  // Compute a culling sphere from the fully-built layout once.
  const sphere = useMemo(() => {
    const box = new THREE.Box3()
    for (const k of blocks) {
      const r = Math.hypot(k.s[0], k.s[1], k.s[2]) / 2
      box.expandByPoint(new THREE.Vector3(k.p[0] - r, k.p[1] - r, k.p[2] - r))
      box.expandByPoint(new THREE.Vector3(k.p[0] + r, k.p[1] + r + 14, k.p[2] + r))
    }
    return box.getBoundingSphere(new THREE.Sphere())
  }, [blocks])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    write(1)
    mesh.boundingSphere = sphere.clone()
    last.current = -1
  }, [blocks, sphere])

  useFrame(() => {
    const b = Math.min(1, Math.max(0, build()))
    if (Math.abs(b - last.current) < 0.0005) return
    last.current = b
    write(b)
  })

  return <instancedMesh ref={ref} args={[geometry, material, count]} castShadow={castShadow} receiveShadow={receiveShadow} />
}
