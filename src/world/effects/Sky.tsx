import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { shared } from '../shared'

/** Gradient sky dome with a soft sun bloom; the horizon colour follows the fog. */
export function Sky() {
  const ref = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => new THREE.SphereGeometry(1, 48, 24), [])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { uFogColor: shared.uFogColor, uSkyTop: shared.uSkyTop, uSunDir: shared.uSunDir, uSunColor: shared.uSunColor, uTime: shared.uTime },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uFogColor; uniform vec3 uSkyTop; uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uTime;
          varying vec3 vDir;
          float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
          void main() {
            vec3 d = normalize(vDir);
            float h = clamp(d.y, -0.2, 1.0);
            vec3 col = mix(uFogColor, uSkyTop, smoothstep(0.0, 0.55, h));
            col += uFogColor * 0.35 * exp(-abs(h) * 18.0);          // horizon haze
            vec3 s = normalize(uSunDir);
            float mu = max(dot(d, s), 0.0);
            col += uSunColor * (pow(mu, 6.0) * 0.08 + pow(mu, 120.0) * 0.35); // sun bloom
            col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;     // dither
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    [],
  )
  useFrame(({ camera }) => ref.current?.position.copy(camera.position))
  return <mesh ref={ref} geometry={geo} material={mat} scale={1500} renderOrder={-10} frustumCulled={false} />
}
