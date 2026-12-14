import { useSyncExternalStore } from 'react'
import type { Tier } from '../lib/quality'

/* ------------------------------------------------------------------ *
 * UI store — low-frequency state that React components render from.
 * ------------------------------------------------------------------ */
export interface UIState {
  phase: 'loading' | 'ready' | 'intro' | 'live'
  sound: boolean
  menuOpen: boolean
  tier: Tier
  lite: boolean // user-chosen or forced static mode (no WebGL)
  webglFailed: boolean
  reducedMotion: boolean
  activeChapter: string
  activeLearning: number
  activeSkill: number
  loadProgress: number
}

type Listener = () => void
const listeners = new Set<Listener>()

let state: UIState = {
  phase: 'loading',
  sound: false,
  menuOpen: false,
  tier: 'medium',
  lite: false,
  webglFailed: false,
  reducedMotion: false,
  activeChapter: 'prologue',
  activeLearning: -1,
  activeSkill: -1,
  loadProgress: 0,
}

export const ui = {
  get: () => state,
  set(patch: Partial<UIState>) {
    let changed = false
    for (const k in patch) {
      const key = k as keyof UIState
      if (state[key] !== patch[key]) changed = true
    }
    if (!changed) return
    state = { ...state, ...patch }
    listeners.forEach((l) => l())
  },
  subscribe(l: Listener) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

export function useUI<T>(selector: (s: UIState) => T): T {
  return useSyncExternalStore(ui.subscribe, () => selector(state), () => selector(state))
}

/* ------------------------------------------------------------------ *
 * World state — high-frequency values written by scroll / timelines
 * and read inside useFrame. Never triggers React renders.
 * ------------------------------------------------------------------ */
export const world = {
  /** Fractional index into the anchor list (0 = hero). */
  anchor: 0,
  /** Smoothed version of `anchor`, written by the camera rig. */
  anchorSmooth: 0,
  /** 0 → 1 cinematic intro progress. 1 = intro finished. */
  intro: 0,
  /** Pointer in normalised device coordinates. */
  pointer: { x: 0, y: 0 },
  /** Ordered anchor names, written by the scroll mapper. */
  anchors: [] as string[],
  /** Interaction highlights mirrored from UI for the 3D world. */
  learning: -1,
  skill: -1,
  /** Debug: skip all damping (used by automated visual checks via ?debug&snap). */
  snap: false,
}

/** Index of a named anchor, or -1. */
export const anchorIndex = (name: string) => world.anchors.indexOf(name)

/** 0→1 as the smoothed anchor approaches `name` from `lead` anchors before it. */
export function approach(name: string, lead = 1) {
  const i = anchorIndex(name)
  if (i < 0) return 0
  const t = (world.anchorSmooth - (i - lead)) / lead
  return Math.min(1, Math.max(0, t))
}
