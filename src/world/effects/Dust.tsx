import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { shared, FOG_GLSL } from '../shared'
import { mulberry32 } from '../../lib/textures'

const SIZE = 60

/** Atmospheric dust that wraps around the camera so it is always present. */
export function Dust({ count }: { count: number }) {
  const { geo, mat } = useMemo(() => {
    const rnd = mulberry32(3)
    const pos = new Float32Array(count * 3)
    const rand = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * SIZE
      pos[i * 3 + 1] = (rnd() - 0.5) * SIZE
      pos[i * 3 + 2] = (rnd() - 0.5) * SIZE
      rand[i] = rnd()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: shared.uTime, uCam: { value: new THREE.Vector3() }, uPixelRatio: shared.uPixelRatio, uFogColor: shared.uFogColor, uFogDensity: shared.uFogDensity, uSun: shared.uSunColor },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform vec3 uCam; uniform float uPixelRatio;
        attribute float aRand; varying float vA; varying float vDepth;
        void main(){
          vec3 p = position + vec3(sin(uTime*0.05 + aRand*40.0)*2.0, uTime*(0.15 + aRand*0.25), cos(uTime*0.04 + aRand*30.0)*2.0);
          p = mod(p - uCam + ${SIZE / 2}.0, ${SIZE}.0) - ${SIZE / 2}.0 + uCam;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vDepth = -mv.z;
          float near = smoothstep(0.5, 3.0, vDepth);
          float far = 1.0 - smoothstep(${SIZE * 0.3}.0, ${SIZE * 0.5}.0, vDepth);
          vA = near * far * (0.35 + 0.65 * aRand) * (0.6 + 0.4 * sin(uTime * (0.5 + aRand) + aRand * 20.0));
          gl_PointSize = (1.2 + aRand * 2.2) * uPixelRatio * (24.0 / max(vDepth, 0.5));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uSun;
        ${FOG_GLSL}
        varying float vA; varying float vDepth;
        void main(){
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          float a = smoothstep(0.5, 0.0, d) * vA * 0.55;
          vec3 col = mix(vec3(0.92, 0.88, 0.8), uSun, 0.5);
          gl_FragColor = vec4(col * a, a);
        }`,
    })
    return { geo, mat }
  }, [count])

  useFrame(({ camera }) => (mat.uniforms.uCam.value as THREE.Vector3).copy(camera.position))
  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={6} />
}
