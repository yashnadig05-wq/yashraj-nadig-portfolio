import { useMemo } from 'react'
import * as THREE from 'three'
import { shared, FOG_GLSL } from '../shared'

/**
 * Fake volumetric light: an open cone whose opacity falls off toward its
 * silhouette (fresnel) and along its length, with slow drifting dust noise.
 */
export function LightShaft({
  from,
  to,
  radiusTop = 0.6,
  radiusBottom = 6,
  color = '#e9d3a2',
  intensity = 0.22,
}: {
  from: [number, number, number]
  to: [number, number, number]
  radiusTop?: number
  radiusBottom?: number
  color?: string
  intensity?: number
}) {
  const { geo, mat, position, quaternion } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const len = a.distanceTo(b)
    const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, len, 48, 1, true)
    const dir = b.clone().sub(a).normalize()
    const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir)
    const position = a.clone().add(b).multiplyScalar(0.5)
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uColor: { value: new THREE.Color(color) }, uIntensity: { value: intensity }, uTime: shared.uTime, uFogColor: shared.uFogColor, uFogDensity: shared.uFogDensity },
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying float vY; varying float vDepth; varying vec3 vP;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          vY = uv.y;
          vP = position;
          vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uIntensity; uniform float uTime;
        ${FOG_GLSL}
        varying vec3 vN; varying vec3 vV; varying float vY; varying float vDepth; varying vec3 vP;
        float h(vec3 p){ return fract(sin(dot(p, vec3(17.1,31.7,11.3))) * 43758.5); }
        float n3(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
        void main(){
          float rim = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
          float along = smoothstep(0.0, 0.25, vY) * smoothstep(1.0, 0.55, vY);
          float dust = 0.65 + 0.35 * n3(vP * 0.35 + vec3(0.0, uTime * 0.12, uTime * 0.05));
          float a = rim * along * dust * uIntensity * (1.0 - fogFactor(vDepth) * 0.6);
          gl_FragColor = vec4(uColor * a, a);
        }`,
    })
    return { geo, mat, position, quaternion }
  }, [from[0], from[1], from[2], to[0], to[1], to[2], radiusTop, radiusBottom, color, intensity])

  return <mesh geometry={geo} material={mat} position={position} quaternion={quaternion} renderOrder={5} />
}
