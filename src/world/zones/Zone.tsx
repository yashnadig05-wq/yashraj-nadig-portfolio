import { useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { shared } from '../shared'

/**
 * Hides a whole district when it is lost in fog, so far-away geometry costs nothing.
 * The visibility distance follows the live fog density.
 */
export function Zone({ center, radius, children }: { center: [number, number, number]; radius: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  const c = useRef(new THREE.Vector3(...center))
  useFrame(({ camera }) => {
    if (!ref.current) return
    const visibleDist = Math.max(140, 2.1 / Math.max(0.002, shared.uFogDensity.value))
    ref.current.visible = camera.position.distanceTo(c.current) < visibleDist + radius
  })
  return <group ref={ref}>{children}</group>
}
