import { Component, Suspense, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, Noise, ToneMapping, SMAA } from '@react-three/postprocessing'
import { ToneMappingMode, BlendFunction } from 'postprocessing'
import { TIERS, type Tier } from '../lib/quality'
import { ui } from '../state/store'
import { useMaterials } from './materials'
import { CameraRig } from './CameraRig'
import { Sky } from './effects/Sky'
import { Dust } from './effects/Dust'
import { FigureParticles } from './effects/FigureParticles'
import { GATEWAY_BLOCKS } from './zones/gatewayLayout'
import { Gateway } from './zones/Gateway'
import { Origins } from './zones/Origins'
import { Academic } from './zones/Academic'
import { Learning } from './zones/Learning'
import { Interests } from './zones/Interests'
import { YathiVana, Aeriva, YathiExports, NextInstallation } from './zones/Projects'
import { Skills } from './zones/Skills'
import { Future } from './zones/Future'

function Ground() {
  const m = useMaterials()
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, -500]} material={m.ground} receiveShadow>
      <planeGeometry args={[4000, 4000]} />
    </mesh>
  )
}

/** Signals the loader once shaders are compiled and a few frames have rendered. */
function ReadySignal() {
  const frames = useRef(0)
  useFrame(() => {
    frames.current++
    if (frames.current === 2) ui.set({ loadProgress: 0.85 })
    if (frames.current === 6) ui.set({ loadProgress: 1 })
  })
  return null
}

function Lights({ shadows }: { shadows: boolean }) {
  const sun = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  return (
    <>
      <directionalLight
        ref={sun}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-camera-near={1}
        shadow-camera-far={200}
        shadow-bias={-0.0004}
        shadow-normalBias={0.05}
      />
      <hemisphereLight ref={hemi} args={['#d9d1c2', '#0b0a09', 0.4]} />
      <CameraRig sun={sun} hemi={hemi} />
    </>
  )
}

function Effects({ mode }: { mode: 'full' | 'light' }) {
  if (mode === 'full')
    return (
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur intensity={0.75} luminanceThreshold={0.82} luminanceSmoothing={0.25} radius={0.75} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.22} darkness={0.78} />
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.32} />
        <SMAA />
      </EffectComposer>
    )
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.82} luminanceSmoothing={0.25} radius={0.7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.22} darkness={0.78} />
    </EffectComposer>
  )
}

function Scene({ tier }: { tier: Tier }) {
  const t = TIERS[tier]
  return (
    <>
      <Environment frames={1} resolution={tier === 'low' ? 64 : 256}>
        <Lightformer form="ring" intensity={1.2} color="#f1e4c8" scale={14} position={[0, 12, -6]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.8} color="#cbd5e4" scale={[12, 4, 1]} position={[-14, 4, 0]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.5} color="#d9b37a" scale={[14, 3, 1]} position={[14, 2, -4]} rotation-y={-Math.PI / 2} />
        <Lightformer form="rect" intensity={0.25} color="#ffffff" scale={[20, 2, 1]} position={[0, 1, 14]} rotation-y={Math.PI} />
      </Environment>
      <Lights shadows={t.shadows} />
      <Sky />
      <Ground />
      <Gateway shadows={t.shadows} />
      <FigureParticles count={t.particles} blocks={GATEWAY_BLOCKS} />
      <Origins crops={t.crops} shadows={t.shadows} />
      <Academic shadows={t.shadows} />
      <Learning shadows={t.shadows} />
      <Interests shadows={t.shadows} />
      <YathiVana reflections={t.reflections} shadows={t.shadows} />
      <Aeriva shadows={t.shadows} />
      <YathiExports shadows={t.shadows} />
      <NextInstallation />
      <Skills shadows={t.shadows} />
      <Future shadows={t.shadows} />
      <Dust count={t.dust} />
      <ReadySignal />
    </>
  )
}

class WorldBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.error('[world] 3D experience failed, switching to lite mode', err)
    ui.set({ webglFailed: true, lite: true, loadProgress: 1 })
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function World({ tier }: { tier: Tier }) {
  const settings = TIERS[tier]
  const [dpr, setDpr] = useState(settings.dpr[1])
  const [post, setPost] = useState(settings.post)
  const fog = useMemo(() => new THREE.FogExp2('#0c0b0a', 0.05), [])

  return (
    <WorldBoundary>
      <Canvas
        className="world-canvas"
        aria-hidden="true"
        dpr={dpr}
        shadows={settings.shadows ? { type: THREE.PCFShadowMap } : false}
        gl={{ antialias: settings.antialias, powerPreference: 'high-performance', stencil: false, alpha: false }}
        camera={{ fov: 36, near: 0.1, far: 3000, position: [0, 4, 70] }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1
          scene.fog = fog
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault()
            ui.set({ webglFailed: true, lite: true })
          })
        }}
      >
        <PerformanceMonitor
          flipflops={3}
          onDecline={() => {
            if (dpr > settings.dpr[0] + 0.01) setDpr((d) => Math.max(settings.dpr[0], d - 0.25))
            else if (post === 'full') setPost('light')
            else if (post === 'light') setPost('none')
          }}
          onIncline={() => setDpr((d) => Math.min(settings.dpr[1], d + 0.15))}
        />
        <Suspense fallback={null}>
          <Scene tier={tier} />
        </Suspense>
        {post !== 'none' && <Effects mode={post} />}
      </Canvas>
    </WorldBoundary>
  )
}
