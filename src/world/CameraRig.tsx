import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { KEYFRAMES, INTRO, type Keyframe } from './keyframes'
import { shared, smoothstep } from './shared'
import { world, ui } from '../state/store'
import { audio } from '../lib/audio'

const v = (a: [number, number, number]) => new THREE.Vector3(...a)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

interface Env {
  fog: THREE.Color
  sky: THREE.Color
  sun: THREE.Color
  fogDensity: number
  sunIntensity: number
  sunDir: THREE.Vector3
  hemi: number
  exposure: number
  fov: number
  shift: number
}

/**
 * Drives the camera and the whole atmosphere from the scroll position:
 * centripetal Catmull-Rom splines through every keyframe's position and
 * target, critically damped, plus interpolated fog / sky / sun / exposure.
 */
export function CameraRig({ sun, hemi }: { sun: React.RefObject<THREE.DirectionalLight | null>; hemi: React.RefObject<THREE.HemisphereLight | null> }) {
  const { camera, scene, gl } = useThree()
  const cam = camera as THREE.PerspectiveCamera

  const { posCurve, tgtCurve, envs } = useMemo(() => {
    const posCurve = new THREE.CatmullRomCurve3(KEYFRAMES.map((k) => v(k.pos)), false, 'centripetal', 0.5)
    const tgtCurve = new THREE.CatmullRomCurve3(KEYFRAMES.map((k) => v(k.target)), false, 'centripetal', 0.5)
    const envs: Env[] = KEYFRAMES.map((k: Keyframe) => ({
      fog: new THREE.Color(k.fog),
      sky: new THREE.Color(k.sky),
      sun: new THREE.Color(k.sun),
      fogDensity: k.fogDensity,
      sunIntensity: k.sunIntensity,
      sunDir: v(k.sunDir).normalize(),
      hemi: k.hemi,
      exposure: k.exposure,
      fov: k.fov,
      shift: k.shift,
    }))
    return { posCurve, tgtCurve, envs }
  }, [])

  const s = useRef({
    pos: v(INTRO.start.pos),
    tgt: v(INTRO.start.target),
    par: new THREE.Vector2(),
    env: { ...envs[0], fog: envs[0].fog.clone(), sky: envs[0].sky.clone(), sun: envs[0].sun.clone(), sunDir: envs[0].sunDir.clone() } as Env,
    tmpP: new THREE.Vector3(),
    tmpT: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(),
    shift: 0,
  })

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const st = s.current
    const reduced = ui.get().reducedMotion
    shared.uTime.value += dt
    shared.uPixelRatio.value = gl.getPixelRatio()

    if (KEYFRAMES.length !== world.anchors.length && world.anchors.length && import.meta.env.DEV) {
      console.warn('[world] keyframes / anchors mismatch', world.anchors)
    }

    // Smooth the scroll position (the scroll itself is already eased by Lenis).
    const lambda = reduced ? 30 : 2.6
    world.anchorSmooth = world.snap ? world.anchor : THREE.MathUtils.damp(world.anchorSmooth, world.anchor, lambda, dt)
    const a = THREE.MathUtils.clamp(world.anchorSmooth, 0, KEYFRAMES.length - 1)
    const t = a / (KEYFRAMES.length - 1)
    posCurve.getPoint(t, st.tmpP)
    tgtCurve.getPoint(t, st.tmpT)

    // Environment between neighbouring keyframes.
    const i = Math.min(KEYFRAMES.length - 2, Math.floor(a))
    const f = smoothstep(0, 1, a - i)
    const A = envs[i]
    const B = envs[i + 1]
    const e = st.env
    e.fog.copy(A.fog).lerp(B.fog, f)
    e.sky.copy(A.sky).lerp(B.sky, f)
    e.sun.copy(A.sun).lerp(B.sun, f)
    e.sunDir.copy(A.sunDir).lerp(B.sunDir, f).normalize()
    e.fogDensity = THREE.MathUtils.lerp(A.fogDensity, B.fogDensity, f)
    e.sunIntensity = THREE.MathUtils.lerp(A.sunIntensity, B.sunIntensity, f)
    e.hemi = THREE.MathUtils.lerp(A.hemi, B.hemi, f)
    e.exposure = THREE.MathUtils.lerp(A.exposure, B.exposure, f)
    e.fov = THREE.MathUtils.lerp(A.fov, B.fov, f)
    e.shift = THREE.MathUtils.lerp(A.shift, B.shift, f)

    // Cinematic intro overrides the scroll camera until it completes.
    const intro = world.intro
    if (intro < 1) {
      const pA = easeInOut(smoothstep(0, 0.44, intro))
      const pB = easeInOut(smoothstep(0.5, 1, intro))
      const close = v(INTRO.close.pos)
      const closeT = v(INTRO.close.target)
      const ip = v(INTRO.start.pos).lerp(close, pA)
      const it = v(INTRO.start.target).lerp(closeT, pA)
      // slow orbit while the figure holds
      const hold = smoothstep(0.38, 0.5, intro) * (1 - pB)
      ip.x += Math.sin(intro * 9) * 0.8 * hold
      ip.lerp(st.tmpP, pB)
      it.lerp(st.tmpT, pB)
      st.tmpP.copy(ip)
      st.tmpT.copy(it)
      const voidness = 1 - smoothstep(0.02, 0.5, intro)
      e.fogDensity = THREE.MathUtils.lerp(e.fogDensity, 0.06, voidness)
      e.sunIntensity *= 0.15 + 0.85 * smoothstep(0.3, 0.75, intro)
      e.exposure *= 0.55 + 0.45 * smoothstep(0, 0.6, intro)
      e.fov = THREE.MathUtils.lerp(e.fov, 36, 1 - pB)
      e.shift *= pB
    }

    // Pointer parallax + gentle handheld breathing.
    const k = reduced ? 0 : 1
    st.par.x = THREE.MathUtils.damp(st.par.x, world.pointer.x, 2, dt)
    st.par.y = THREE.MathUtils.damp(st.par.y, world.pointer.y, 2, dt)
    const time = state.clock.elapsedTime
    st.right.setFromMatrixColumn(cam.matrixWorld, 0)
    st.up.setFromMatrixColumn(cam.matrixWorld, 1)
    st.tmpP.addScaledVector(st.right, (st.par.x * 0.7 + Math.sin(time * 0.31) * 0.06) * k)
    st.tmpP.addScaledVector(st.up, (st.par.y * 0.35 + Math.sin(time * 0.23) * 0.05) * k)

    // Ease the final camera toward the computed shot (absorbs any discontinuity).
    const follow = intro < 1 || world.snap ? 1 : 1 - Math.exp(-dt * (reduced ? 40 : 6))
    st.pos.lerp(st.tmpP, follow)
    st.tgt.lerp(st.tmpT, follow)
    cam.position.copy(st.pos)
    cam.lookAt(st.tgt)
    // Off-centre framing: slide the projection window so the subject sits beside the copy.
    const { width, height } = state.size
    const wide = width / height > 1.1 ? 1 : 0.25
    st.shift = world.snap ? e.shift * wide : THREE.MathUtils.damp(st.shift, e.shift * wide, 3, dt)
    const ox = Math.round(-st.shift * width)
    const view = cam.view
    if (Math.abs(cam.fov - e.fov) > 0.01 || !view || view.offsetX !== ox || view.fullWidth !== width || view.fullHeight !== height) {
      cam.fov = e.fov
      cam.setViewOffset(width, height, ox, 0, width, height)
    }

    // Atmosphere.
    const fog = scene.fog as THREE.FogExp2
    fog.color.copy(e.fog)
    fog.density = e.fogDensity
    shared.uFogColor.value.copy(e.fog)
    shared.uFogDensity.value = e.fogDensity
    shared.uSkyTop.value.copy(e.sky)
    shared.uSunColor.value.copy(e.sun)
    shared.uSunDir.value.copy(e.sunDir)
    gl.setClearColor(e.fog)
    scene.environmentIntensity = 1.0 * e.exposure

    if (sun.current) {
      sun.current.color.copy(e.sun)
      sun.current.intensity = e.sunIntensity * e.exposure
      sun.current.position.copy(st.tgt).addScaledVector(e.sunDir, 80)
      sun.current.target.position.copy(st.tgt)
      sun.current.target.updateMatrixWorld()
    }
    if (hemi.current) {
      hemi.current.intensity = e.hemi * 3 * e.exposure
      hemi.current.groundColor.copy(e.fog)
    }

    audio.setPosition(a, KEYFRAMES.length)
  })

  return null
}
