/**
 * Generative ambient score — everything is synthesised live with the Web Audio API,
 * so there are no audio files to download. Silent until `enable()` is called from a
 * user gesture (the visitor explicitly opts in).
 */
const ROOTS = [36.71, 41.2, 43.65, 32.7, 49, 38.89, 36.71] // D1-ish progression by world region (Hz)

class AmbientEngine {
  private ctx: AudioContext | null = null
  private master!: GainNode
  private droneFilter!: BiquadFilterNode
  private oscs: OscillatorNode[] = []
  private airGain!: GainNode
  private region = -1
  enabled = false

  private build() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AC()
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = 0
    const comp = ctx.createDynamicsCompressor()
    this.master.connect(comp).connect(ctx.destination)

    // Drone: detuned saws + sub sine through a slowly breathing low-pass.
    this.droneFilter = ctx.createBiquadFilter()
    this.droneFilter.type = 'lowpass'
    this.droneFilter.frequency.value = 280
    this.droneFilter.Q.value = 0.7
    const droneGain = ctx.createGain()
    droneGain.gain.value = 0.16
    this.droneFilter.connect(droneGain).connect(this.master)

    const mk = (type: OscillatorType, mult: number, detune: number, g: number) => {
      const o = ctx.createOscillator()
      o.type = type
      o.frequency.value = ROOTS[0] * mult
      o.detune.value = detune
      const gn = ctx.createGain()
      gn.gain.value = g
      o.connect(gn).connect(this.droneFilter)
      o.start()
      this.oscs.push(o)
      ;(o as OscillatorNode & { mult: number }).mult = mult
    }
    mk('sawtooth', 1, -7, 0.35)
    mk('sawtooth', 1, 6, 0.35)
    mk('sine', 0.5, 0, 0.9)
    mk('triangle', 1.5, 3, 0.18) // fifth
    mk('sine', 3, -4, 0.05) // shimmer

    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.05
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 120
    lfo.connect(lfoGain).connect(this.droneFilter.frequency)
    lfo.start()

    // Air: filtered noise bed.
    const noise = ctx.createBufferSource()
    noise.buffer = this.noiseBuffer(4)
    noise.loop = true
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 900
    bp.Q.value = 0.4
    this.airGain = ctx.createGain()
    this.airGain.gain.value = 0.025
    noise.connect(bp).connect(this.airGain).connect(this.master)
    noise.start()
  }

  private noiseBuffer(seconds: number) {
    const ctx = this.ctx!
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
    const d = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1
      last = (last + 0.02 * w) / 1.02 // brown-ish
      d[i] = last * 3.5
    }
    return buf
  }

  async enable() {
    if (!this.ctx) this.build()
    await this.ctx!.resume()
    this.enabled = true
    const t = this.ctx!.currentTime
    this.master.gain.cancelScheduledValues(t)
    this.master.gain.setTargetAtTime(0.55, t, 1.2)
  }

  disable() {
    this.enabled = false
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(t)
    this.master.gain.setTargetAtTime(0, t, 0.25)
  }

  /** Called continuously with the world position (fractional anchor). */
  setPosition(anchor: number, total: number) {
    if (!this.ctx || !this.enabled) return
    const region = Math.min(ROOTS.length - 1, Math.floor((anchor / Math.max(1, total - 1)) * ROOTS.length))
    const t = this.ctx.currentTime
    if (region !== this.region) {
      if (this.region !== -1) this.swell()
      this.region = region
      for (const o of this.oscs) {
        const mult = (o as OscillatorNode & { mult: number }).mult
        o.frequency.setTargetAtTime(ROOTS[region] * mult, t, 2.5)
      }
    }
    // Brighter in the middle of the journey, calmer at the end.
    const p = anchor / Math.max(1, total - 1)
    this.droneFilter.frequency.setTargetAtTime(240 + Math.sin(p * Math.PI) * 260, t, 1)
    this.airGain.gain.setTargetAtTime(0.02 + (1 - p) * 0.015, t, 1)
  }

  /** Soft transitional swell between regions. */
  swell() {
    if (!this.ctx || !this.enabled) return
    const ctx = this.ctx
    const src = ctx.createBufferSource()
    src.buffer = this.noiseBuffer(3)
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.Q.value = 2
    const g = ctx.createGain()
    const t = ctx.currentTime
    f.frequency.setValueAtTime(200, t)
    f.frequency.exponentialRampToValueAtTime(1800, t + 1.4)
    f.frequency.exponentialRampToValueAtTime(300, t + 2.8)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.05, t + 1.2)
    g.gain.linearRampToValueAtTime(0, t + 2.9)
    src.connect(f).connect(g).connect(this.master)
    src.start()
    src.stop(t + 3)
  }

  /** Quiet interaction feedback. */
  tick(pitch = 1) {
    if (!this.ctx || !this.enabled) return
    const ctx = this.ctx
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    const t = ctx.currentTime
    o.type = 'sine'
    o.frequency.setValueAtTime(1320 * pitch, t)
    o.frequency.exponentialRampToValueAtTime(880 * pitch, t + 0.08)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.025, t + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
    o.connect(g).connect(this.master)
    o.start(t)
    o.stop(t + 0.14)
  }

  /** Deep "construction" impact used by the intro. */
  impact() {
    if (!this.ctx || !this.enabled) return
    const ctx = this.ctx
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    const t = ctx.currentTime
    o.type = 'sine'
    o.frequency.setValueAtTime(90, t)
    o.frequency.exponentialRampToValueAtTime(32, t + 1.6)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2)
    o.connect(g).connect(this.master)
    o.start(t)
    o.stop(t + 2.3)
  }
}

export const audio = new AmbientEngine()
