import * as THREE from 'three'
import { makeConcrete } from '../lib/textures'

/**
 * Inject world-space triplanar sampling for `map` and `roughnessMap` into a
 * MeshStandardMaterial so huge procedural slabs keep a constant texel density
 * (no stretched UVs), including when instanced.
 */
export function triplanar<T extends THREE.MeshStandardMaterial>(mat: T, scale = 0.12): T {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTpScale = { value: scale }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTpPos;\nvarying vec3 vTpN;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 tpP = vec4(transformed, 1.0);
        vec3 tpN = objectNormal;
        #ifdef USE_INSTANCING
          tpP = instanceMatrix * tpP;
          tpN = mat3(instanceMatrix) * tpN;
        #endif
        vTpPos = (modelMatrix * tpP).xyz;
        vTpN = normalize(mat3(modelMatrix) * tpN);`,
      )
    const sample = (tex: string) => `(texture2D(${tex}, tp.zy) * tpW.x + texture2D(${tex}, tp.xz) * tpW.y + texture2D(${tex}, tp.xy) * tpW.z)`
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vTpPos;\nvarying vec3 vTpN;\nuniform float uTpScale;',
      )
      .replace(
        '#include <map_fragment>',
        `vec3 tpW = pow(abs(vTpN), vec3(4.0)); tpW /= (tpW.x + tpW.y + tpW.z);
        vec3 tp = vTpPos * uTpScale;
        #ifdef USE_MAP
          diffuseColor *= ${sample('map')};
        #endif`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `float roughnessFactor = roughness;
        #ifdef USE_ROUGHNESSMAP
          roughnessFactor *= ${sample('roughnessMap')}.g;
        #endif`,
      )
  }
  mat.customProgramCacheKey = () => 'triplanar-' + scale
  return mat
}

let cache: ReturnType<typeof createMaterials> | null = null

function createMaterials() {
  const concreteTex = makeConcrete(512, 11)
  const stoneTex = makeConcrete(256, 23, 0.72)

  const concrete = triplanar(
    new THREE.MeshStandardMaterial({ color: '#ebe6dd', map: concreteTex.map, roughnessMap: concreteTex.roughnessMap, roughness: 1, metalness: 0, envMapIntensity: 0.6 }),
    0.09,
  )
  const darkConcrete = triplanar(
    new THREE.MeshStandardMaterial({ color: '#a39f98', map: concreteTex.map, roughnessMap: concreteTex.roughnessMap, roughness: 0.95, envMapIntensity: 0.5 }),
    0.07,
  )
  const ground = triplanar(
    new THREE.MeshStandardMaterial({ color: '#7b766f', map: concreteTex.map, roughnessMap: concreteTex.roughnessMap, roughness: 0.82, envMapIntensity: 0.4 }),
    0.05,
  )
  const ivoryStone = triplanar(
    new THREE.MeshStandardMaterial({ color: '#fff6e6', map: stoneTex.map, roughnessMap: stoneTex.roughnessMap, roughness: 0.8, envMapIntensity: 0.7 }),
    0.15,
  )
  const warmStone = triplanar(
    new THREE.MeshStandardMaterial({ color: '#f2d2aa', map: stoneTex.map, roughnessMap: stoneTex.roughnessMap, roughness: 0.92, envMapIntensity: 0.5 }),
    0.12,
  )
  const bronze = new THREE.MeshStandardMaterial({ color: '#8a6a44', metalness: 1, roughness: 0.38, envMapIntensity: 1.1 })
  const gold = new THREE.MeshStandardMaterial({ color: '#c9a96a', metalness: 1, roughness: 0.24, envMapIntensity: 1.3 })
  const obsidian = new THREE.MeshStandardMaterial({ color: '#0c0c0e', metalness: 0.35, roughness: 0.14, envMapIntensity: 1.2 })
  const graphite = new THREE.MeshStandardMaterial({ color: '#2a2a30', metalness: 0.6, roughness: 0.42, envMapIntensity: 0.8 })
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#b9c9c4',
    metalness: 0,
    roughness: 0.04,
    transparent: true,
    opacity: 0.16,
    envMapIntensity: 2.2,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const foliage = new THREE.MeshStandardMaterial({ color: '#1f2b1a', roughness: 0.95, envMapIntensity: 0.3 })
  const water = new THREE.MeshStandardMaterial({ color: '#07090a', metalness: 0.9, roughness: 0.06, envMapIntensity: 1.4 })

  return { concrete, darkConcrete, ground, ivoryStone, warmStone, bronze, gold, obsidian, graphite, glass, foliage, water }
}

export function useMaterials() {
  if (!cache) cache = createMaterials()
  return cache
}
export type Materials = ReturnType<typeof createMaterials>
