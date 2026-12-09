import {
  buildLullabyPattern,
  buildSongPattern,
  type CountryId,
  type Decade,
  type DrumSound,
  type LeadType,
  type PatternEvent,
  type SongPattern,
} from './music'
import { LULLABY_TERM, fetchPreviewUrl, getRealTrack } from './real-tracks'

interface ActiveTrack {
  audio: HTMLAudioElement
  output: GainNode
  nodes: AudioNode[]
}

interface DecadeStyle {
  wave: OscillatorType
  bassWave: OscillatorType
  brightness: number
  chorus: number
}

const DECADE_STYLE: Record<Decade, DecadeStyle> = {
  '70s': { wave: 'triangle', bassWave: 'sine', brightness: 3200, chorus: 3 },
  '80s': { wave: 'square', bassWave: 'sawtooth', brightness: 7000, chorus: 9 },
  '90s': { wave: 'sawtooth', bassWave: 'square', brightness: 4600, chorus: 5 },
  '00s': { wave: 'sawtooth', bassWave: 'sine', brightness: 9500, chorus: 14 },
}

interface ActiveSong {
  key: string
  pattern: SongPattern
  style: DecadeStyle
  step: number
  nextTime: number
  stepDur: number
  detune: number
  output: GainNode
  extraNodes: AudioNode[]
}

const MASTER_MIN_GAIN = 0.35
const PLAY_TIMEOUT_MS = 8000
const AD_SOUNDS = ['/sounds/pedo-meme.mp3', '/sounds/pedo-mini.mp3', '/sounds/pedo.mp3']

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}
const midiToFreq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12)

class AudioEngine {
  readonly ctx: AudioContext
  private master: GainNode
  private analyser: AnalyserNode
  private musicBus: GainNode
  private radioFilter: BiquadFilterNode
  private noiseGain: GainNode
  private noiseFilter: BiquadFilterNode
  private noiseBuffer: AudioBuffer
  private noiseSource: AudioBufferSourceNode | null = null
  private songs = new Map<string, ActiveSong>()
  private tracks = new Map<string, ActiveTrack>()
  private mainToken = 0
  private lullabyToken = 0
  private timer: ReturnType<typeof setInterval> | null = null
  private levelData: Uint8Array<ArrayBuffer>
  private freqData: Uint8Array<ArrayBuffer>
  private interference = 0.25
  private layerCounter = 0
  private lfo: OscillatorNode | null = null
  private lfoGain: GainNode | null = null
  private volume = 0.5
  private epoch = 0
  private adBuffers = new Map<number, Promise<AudioBuffer | null>>()
  private adSources = new Set<AudioBufferSourceNode>()
  activated = false

  constructor() {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    this.ctx = new Ctor()

    this.analyser = this.ctx.createAnalyser()
    this.analyser.fftSize = 256
    this.analyser.connect(this.ctx.destination)

    this.master = this.ctx.createGain()
    this.master.gain.value = 0.5
    this.master.connect(this.analyser)

    this.radioFilter = this.ctx.createBiquadFilter()
    this.radioFilter.type = 'lowpass'
    this.radioFilter.connect(this.master)

    this.musicBus = this.ctx.createGain()
    this.musicBus.gain.value = 0.9
    this.musicBus.connect(this.radioFilter)

    this.noiseFilter = this.ctx.createBiquadFilter()
    this.noiseFilter.type = 'bandpass'
    this.noiseFilter.frequency.value = 1600
    this.noiseFilter.Q.value = 0.6
    this.noiseGain = this.ctx.createGain()
    this.noiseGain.gain.value = 0
    this.noiseFilter.connect(this.noiseGain)
    this.noiseGain.connect(this.master)

    this.noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate)
    const data = this.noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

    this.levelData = new Uint8Array(this.analyser.fftSize)
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount)
    this.applyInterference()
  }

  resumeIfSuspended() {
    if (this.ctx.state === 'suspended') void this.ctx.resume()
  }

  async activate() {
    try {
      await this.ctx.resume()
    } catch {
      // el navegador puede rechazar el resume; seguimos igual
    }
    const t = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(t)
    this.master.gain.setValueAtTime(this.volume, t)
    this.activated = true
    try {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.frequency.value = 440
      gain.gain.setValueAtTime(0.3, t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
      osc.connect(gain).connect(this.master)
      osc.start(t)
      osc.stop(t + 0.22)
    } catch {
      // el beep es solo un desbloqueo, no es crítico
    }
    this.startStatic()
  }

  /** Apaga todo: pistas, música de fondo, efectos, estática y suspende el AudioContext. */
  deactivate() {
    this.activated = false
    this.stopAll()
    this.stopAdSounds()
    this.stopStatic()
    const t = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(t)
    this.master.gain.setValueAtTime(0, t)
    this.noiseGain.gain.cancelScheduledValues(t)
    this.noiseGain.gain.setValueAtTime(0, t)
    setTimeout(() => {
      if (!this.activated) void this.ctx.suspend().catch(() => {})
    }, 400)
  }

  setVolume(value: number) {
    const gain = Math.max(0, Math.min(1, value))
    this.volume = gain
    if (!this.activated) return
    this.master.gain.setTargetAtTime(gain, this.ctx.currentTime, 0.03)
  }

  get defaultVolume() {
    return Math.max(MASTER_MIN_GAIN, 0.5)
  }

  setInterference(value: number) {
    this.interference = Math.max(0, Math.min(1, value))
    this.applyInterference()
  }

  private applyInterference() {
    const x = this.interference
    const t = this.ctx.currentTime
    this.radioFilter.frequency.setTargetAtTime(600 + 11000 * Math.pow(1 - x, 2), t, 0.05)
    this.radioFilter.Q.setTargetAtTime(0.7 + x * 7, t, 0.05)
    this.noiseGain.gain.setTargetAtTime(this.activated ? 0.012 + x * 0.24 : 0, t, 0.05)
  }

  private startStatic() {
    if (this.noiseSource) return
    const src = this.ctx.createBufferSource()
    src.buffer = this.noiseBuffer
    src.loop = true
    src.connect(this.noiseFilter)
    src.start()
    this.noiseSource = src

    const lfo = this.ctx.createOscillator()
    const lfoGain = this.ctx.createGain()
    lfo.frequency.value = 0.35
    lfoGain.gain.value = 500
    lfo.connect(lfoGain).connect(this.noiseFilter.frequency)
    lfo.start()
    this.lfo = lfo
    this.lfoGain = lfoGain
    this.applyInterference()
  }

  private stopStatic() {
    try {
      this.noiseSource?.stop()
    } catch {
      // ya estaba detenido
    }
    this.noiseSource?.disconnect()
    this.noiseSource = null
    try {
      this.lfo?.stop()
    } catch {
      // ya estaba detenido
    }
    this.lfo?.disconnect()
    this.lfoGain?.disconnect()
    this.lfo = null
    this.lfoGain = null
  }

  // ---- Sonidos de anuncios (modo disfuncional) ----

  /** Reproduce 1 de los 3 sonidos al azar. Solo suena si la radio está encendida. */
  playAdSound() {
    if (!this.activated || this.ctx.state !== 'running') return
    const index = Math.floor(Math.random() * AD_SOUNDS.length)
    this.loadAdBuffer(index)
      .then((buffer) => {
        if (!buffer || !this.activated) return
        try {
          const src = this.ctx.createBufferSource()
          const gain = this.ctx.createGain()
          src.buffer = buffer
          gain.gain.value = 1
          src.connect(gain).connect(this.master)
          this.adSources.add(src)
          src.onended = () => {
            this.adSources.delete(src)
            try {
              gain.disconnect()
            } catch {
              // ya desconectado
            }
          }
          src.start()
        } catch {
          // un sonido que falla no debe romper la app
        }
      })
      .catch(() => {})
  }

  private loadAdBuffer(index: number) {
    const cached = this.adBuffers.get(index)
    if (cached) return cached
    const promise = (async () => {
      try {
        const res = await withTimeout(fetch(AD_SOUNDS[index]), 6000)
        if (!res.ok) return null
        const data = await res.arrayBuffer()
        return await this.ctx.decodeAudioData(data)
      } catch {
        return null
      }
    })()
    this.adBuffers.set(index, promise)
    void promise.then((buffer) => {
      if (!buffer) this.adBuffers.delete(index)
    })
    return promise
  }

  private stopAdSounds() {
    for (const src of this.adSources) {
      try {
        src.stop()
      } catch {
        // ya detenido
      }
    }
    this.adSources.clear()
  }

  getLevel() {
    this.analyser.getByteTimeDomainData(this.levelData)
    let sum = 0
    for (let i = 0; i < this.levelData.length; i++) {
      const v = (this.levelData[i] - 128) / 128
      sum += v * v
    }
    return Math.min(1, Math.sqrt(sum / this.levelData.length) * 3)
  }

  getBands(count: number) {
    this.analyser.getByteFrequencyData(this.freqData)
    const bands: number[] = []
    const usable = Math.floor(this.freqData.length * 0.7)
    const size = Math.max(1, Math.floor(usable / count))
    for (let b = 0; b < count; b++) {
      let sum = 0
      for (let i = 0; i < size; i++) sum += this.freqData[b * size + i] ?? 0
      bands.push(sum / size / 255)
    }
    return bands
  }

  private async playTrack(
    key: string,
    term: string,
    opts: {
      destination: AudioNode
      gain?: number
      playbackRate?: number
      sends?: AudioNode[]
      extraNodes?: AudioNode[]
      isCurrent?: () => boolean
    },
  ): Promise<boolean> {
    const epoch = this.epoch
    const stale = () => epoch !== this.epoch || (opts.isCurrent ? !opts.isCurrent() : false)
    const discardExtras = () => {
      for (const node of opts.extraNodes ?? []) {
        try {
          node.disconnect()
        } catch {
          // ya desconectado
        }
      }
    }
    let audio: HTMLAudioElement | null = null
    let registered = false
    try {
      // fetchPreviewUrl tiene timeout propio y nunca rechaza
      const preview = await fetchPreviewUrl(term)
      if (!preview || stale()) {
        discardExtras()
        return false
      }

      audio = new Audio()
      audio.crossOrigin = 'anonymous'
      audio.preload = 'auto'
      audio.loop = true
      if (opts.playbackRate) {
        audio.preservesPitch = false
        audio.playbackRate = opts.playbackRate
      }
      audio.src = preview

      const source = this.ctx.createMediaElementSource(audio)
      const output = this.ctx.createGain()
      const target = opts.gain ?? 0.9
      const t = this.ctx.currentTime
      output.gain.setValueAtTime(0, t)
      output.gain.linearRampToValueAtTime(target, t + 0.6)
      source.connect(output).connect(opts.destination)
      for (const send of opts.sends ?? []) output.connect(send)

      this.stopTrack(key)
      this.tracks.set(key, { audio, output, nodes: [source, ...(opts.extraNodes ?? [])] })
      registered = true

      const mine = audio
      mine.addEventListener(
        'error',
        () => {
          this.stopTrackIf(key, mine)
        },
        { once: true },
      )

      // play() puede quedarse colgado si la red se estanca: lo cortamos con timeout
      await withTimeout(mine.play(), PLAY_TIMEOUT_MS)
      if (stale()) {
        this.stopTrackIf(key, mine)
        return false
      }
      return true
    } catch {
      if (audio) {
        if (registered) {
          this.stopTrackIf(key, audio)
        } else {
          audio.pause()
          audio.removeAttribute('src')
          discardExtras()
        }
      }
      return false
    }
  }

  private stopTrackIf(key: string, audio: HTMLAudioElement) {
    if (this.tracks.get(key)?.audio === audio) this.stopTrack(key)
  }

  private stopTrack(key: string) {
    const track = this.tracks.get(key)
    if (!track) return
    this.tracks.delete(key)
    const t = this.ctx.currentTime
    track.output.gain.cancelScheduledValues(t)
    track.output.gain.setValueAtTime(track.output.gain.value, t)
    track.output.gain.linearRampToValueAtTime(0, t + 0.2)
    setTimeout(() => {
      try {
        track.audio.pause()
        track.audio.removeAttribute('src')
        track.audio.load()
        track.output.disconnect()
        for (const node of track.nodes) node.disconnect()
      } catch {
        // limpieza best-effort
      }
    }, 300)
  }

  playExclusive(country: CountryId, decade: Decade) {
    for (const key of [...this.songs.keys()]) {
      if (key !== 'lullaby') this.stopSong(key)
    }
    for (const key of [...this.tracks.keys()]) {
      if (key !== 'lullaby') this.stopTrack(key)
    }
    const token = ++this.mainToken
    const real = getRealTrack(country, decade)
    const fallback = () =>
      this.addSong(`main-${country}-${decade}`, buildSongPattern(country, decade), DECADE_STYLE[decade], {
        destination: this.musicBus,
      })
    if (!real) {
      fallback()
      return
    }
    void this.playTrack('main', real.term, {
      destination: this.musicBus,
      isCurrent: () => token === this.mainToken,
    }).then((ok) => {
      if (!ok && token === this.mainToken) fallback()
    })
  }

  addChaosLayer(country: CountryId, decade: Decade) {
    const chaosKeys = [
      ...[...this.songs.keys()].filter((k) => k.startsWith('chaos-')),
      ...[...this.tracks.keys()].filter((k) => k.startsWith('chaos-')),
    ]
    if (chaosKeys.length >= 9) {
      this.stopSong(chaosKeys[0])
      this.stopTrack(chaosKeys[0])
    }

    const makeDelay = () => {
      const delay = this.ctx.createDelay(1.5)
      delay.delayTime.value = 0.1 + Math.random() * 0.6
      const feedback = this.ctx.createGain()
      feedback.gain.value = 0.35
      delay.connect(feedback).connect(delay)
      delay.connect(this.musicBus)
      return { delay, feedback }
    }
    const addSynth = (key: string) => {
      const { delay, feedback } = makeDelay()
      this.addSong(key, buildSongPattern(country, decade), DECADE_STYLE[decade], {
        destination: this.musicBus,
        detune: (Math.random() < 0.5 ? -1 : 1) * (25 + Math.random() * 80),
        tempoMul: 0.88 + Math.random() * 0.24,
        startOffset: Math.random() * 0.8,
        sends: [delay],
        extraNodes: [delay, feedback],
      })
    }

    this.layerCounter++
    const key = `chaos-${country}-${decade}-${this.layerCounter}`
    const real = getRealTrack(country, decade)
    if (!real) {
      addSynth(key)
      return
    }
    const epoch = this.epoch
    const { delay, feedback } = makeDelay()
    void this.playTrack(key, real.term, {
      destination: this.musicBus,
      gain: 0.7,
      playbackRate: 0.88 + Math.random() * 0.24,
      sends: [delay],
      extraNodes: [delay, feedback],
    }).then((ok) => {
      // si el MP3 falla, la capa sigue sonando con el sintetizador
      if (!ok && epoch === this.epoch && this.activated) addSynth(key)
    })
  }

  startLullaby() {
    if (this.songs.has('lullaby') || this.tracks.has('lullaby')) return
    const token = ++this.lullabyToken
    void this.playTrack('lullaby', LULLABY_TERM, {
      destination: this.master,
      gain: 0.55,
      isCurrent: () => token === this.lullabyToken,
    }).then((ok) => {
      if (!ok && token === this.lullabyToken && !this.songs.has('lullaby')) {
        this.addSong('lullaby', buildLullabyPattern(), DECADE_STYLE['70s'], {
          destination: this.master,
          gain: 0.55,
        })
      }
    })
  }

  stopLullaby() {
    this.lullabyToken++
    this.stopSong('lullaby')
    this.stopTrack('lullaby')
  }

  stopAll() {
    this.epoch++
    this.mainToken++
    this.lullabyToken++
    for (const key of [...this.songs.keys()]) this.stopSong(key)
    for (const key of [...this.tracks.keys()]) this.stopTrack(key)
  }

  stopChaosLayers() {
    for (const key of [...this.songs.keys()]) if (key.startsWith('chaos-')) this.stopSong(key)
    for (const key of [...this.tracks.keys()]) if (key.startsWith('chaos-')) this.stopTrack(key)
  }

  private addSong(
    key: string,
    pattern: SongPattern,
    style: DecadeStyle,
    opts: {
      destination: AudioNode
      detune?: number
      tempoMul?: number
      startOffset?: number
      gain?: number
      sends?: AudioNode[]
      extraNodes?: AudioNode[]
    },
  ) {
    const output = this.ctx.createGain()
    output.gain.value = opts.gain ?? 0.8
    const tone = this.ctx.createBiquadFilter()
    tone.type = 'lowpass'
    tone.frequency.value = style.brightness
    output.connect(tone)
    tone.connect(opts.destination)
    for (const send of opts.sends ?? []) tone.connect(send)

    this.songs.set(key, {
      key,
      pattern,
      style,
      step: 0,
      nextTime: this.ctx.currentTime + 0.06 + (opts.startOffset ?? 0),
      stepDur: pattern.stepDur / (opts.tempoMul ?? 1),
      detune: opts.detune ?? 0,
      output,
      extraNodes: [tone, ...(opts.extraNodes ?? [])],
    })
    this.ensureScheduler()
  }

  private stopSong(key: string) {
    const song = this.songs.get(key)
    if (!song) return
    this.songs.delete(key)
    const t = this.ctx.currentTime
    song.output.gain.cancelScheduledValues(t)
    song.output.gain.setValueAtTime(song.output.gain.value, t)
    song.output.gain.linearRampToValueAtTime(0, t + 0.15)
    setTimeout(() => {
      song.output.disconnect()
      for (const node of song.extraNodes) node.disconnect()
    }, 2500)
  }

  private ensureScheduler() {
    if (this.timer) return
    this.timer = setInterval(() => this.tick(), 25)
  }

  private tick() {
    if (this.songs.size === 0) {
      if (this.timer) clearInterval(this.timer)
      this.timer = null
      return
    }
    const now = this.ctx.currentTime
    for (const song of this.songs.values()) {
      // un patrón inválido nunca debe dejar el planificador girando
      if (!(song.stepDur > 0.01) || !(song.pattern.length > 0)) {
        this.stopSong(song.key)
        continue
      }
      if (song.nextTime < now - 0.25) song.nextTime = now + 0.05
      let guard = 0
      while (song.nextTime < now + 0.12 && guard++ < 32) {
        try {
          for (const event of song.pattern.events[song.step] ?? []) {
            this.playEvent(event, song.nextTime, song)
          }
        } catch {
          // un evento roto no frena el resto
        }
        song.nextTime += song.stepDur
        song.step = (song.step + 1) % song.pattern.length
      }
    }
  }

  private playEvent(event: PatternEvent, t: number, song: ActiveSong) {
    const out = song.output
    if (event.kind === 'drum') {
      this.drum(event.sound, t, out, event.gain)
      return
    }
    const dur = event.dur * song.stepDur
    if (event.kind === 'bass') {
      this.voice(midiToFreq(event.midi[0]), t, dur * 0.9, song.style.bassWave, 0.22, out, song.detune, {
        attack: 0.005,
        release: 0.08,
        lowpass: 900,
      })
    } else if (event.kind === 'chord') {
      for (const midi of event.midi) {
        this.voice(midiToFreq(midi), t, dur * 0.8, 'triangle', 0.05, out, song.detune, {
          attack: 0.01,
          release: 0.12,
        })
      }
    } else if (event.kind === 'box') {
      for (const midi of event.midi) this.musicBox(midiToFreq(midi), t, dur, out)
    } else {
      this.lead(song.pattern.lead, midiToFreq(event.midi[0]), t, dur, song)
    }
  }

  private lead(type: LeadType, freq: number, t: number, dur: number, song: ActiveSong) {
    const out = song.output
    const { wave, chorus } = song.style
    switch (type) {
      case 'pluck':
        this.voice(freq, t, 0.05, 'triangle', 0.2, out, song.detune, { attack: 0.003, release: 0.35 })
        this.voice(freq * 2, t, 0.02, 'sine', 0.05, out, song.detune, { attack: 0.002, release: 0.2 })
        break
      case 'flute':
        this.voice(freq, t, dur * 0.9, 'sine', 0.18, out, song.detune, {
          attack: 0.04,
          release: 0.15,
          vibrato: 5.5,
        })
        break
      case 'accordion':
        for (const d of [-10, 10]) {
          this.voice(freq, t, dur * 0.85, 'square', 0.06, out, song.detune + d, {
            attack: 0.02,
            release: 0.06,
            lowpass: 2600,
          })
        }
        break
      case 'brass':
        this.voice(freq, t, dur * 0.8, 'sawtooth', 0.1, out, song.detune, {
          attack: 0.03,
          release: 0.08,
          lowpass: 2200,
        })
        this.voice(freq * 1.5, t, dur * 0.8, 'sawtooth', 0.04, out, song.detune, {
          attack: 0.03,
          release: 0.08,
          lowpass: 2200,
        })
        break
      default:
        this.voice(freq, t, dur * 0.85, wave, 0.09, out, song.detune - chorus, {
          attack: 0.01,
          release: 0.1,
        })
        this.voice(freq, t, dur * 0.85, wave, 0.07, out, song.detune + chorus, {
          attack: 0.01,
          release: 0.1,
        })
    }
  }

  private voice(
    freq: number,
    t: number,
    dur: number,
    wave: OscillatorType,
    level: number,
    out: AudioNode,
    detune: number,
    opts: { attack: number; release: number; vibrato?: number; lowpass?: number },
  ) {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = wave
    osc.frequency.value = freq
    osc.detune.value = detune
    let last: AudioNode = osc
    if (opts.lowpass) {
      const lp = this.ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = opts.lowpass
      osc.connect(lp)
      last = lp
    }
    last.connect(gain).connect(out)

    const end = t + Math.max(0.02, dur)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(level, t + opts.attack)
    gain.gain.setValueAtTime(level, Math.max(t + opts.attack, end))
    gain.gain.exponentialRampToValueAtTime(0.0001, end + opts.release)

    if (opts.vibrato) {
      const lfo = this.ctx.createOscillator()
      const lfoGain = this.ctx.createGain()
      lfo.frequency.value = opts.vibrato
      lfoGain.gain.value = freq * 0.012
      lfo.connect(lfoGain).connect(osc.frequency)
      lfo.start(t)
      lfo.stop(end + opts.release + 0.05)
    }
    osc.start(t)
    osc.stop(end + opts.release + 0.05)
  }

  private musicBox(freq: number, t: number, dur: number, out: AudioNode) {
    const partials: [number, number][] = [
      [1, 0.16],
      [4, 0.03],
    ]
    for (const [mul, level] of partials) {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq * mul
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(level, t + 0.005)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(1.2, dur))
      osc.connect(gain).connect(out)
      osc.start(t)
      osc.stop(t + Math.max(1.2, dur) + 0.05)
    }
  }

  private noiseBurst(
    t: number,
    dur: number,
    level: number,
    out: AudioNode,
    filter: { type: BiquadFilterType; freq: number; q?: number },
    shape: 'decay' | 'scrape' = 'decay',
  ) {
    const src = this.ctx.createBufferSource()
    src.buffer = this.noiseBuffer
    const f = this.ctx.createBiquadFilter()
    f.type = filter.type
    f.frequency.value = filter.freq
    f.Q.value = filter.q ?? 1
    const gain = this.ctx.createGain()
    if (shape === 'scrape') {
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.linearRampToValueAtTime(level, t + dur * 0.8)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    } else {
      gain.gain.setValueAtTime(level, t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    }
    src.connect(f).connect(gain).connect(out)
    src.start(t, Math.random() * 1.5)
    src.stop(t + dur + 0.02)
  }

  private pitchedHit(t: number, from: number, to: number, dur: number, level: number, out: AudioNode, wave: OscillatorType = 'sine') {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = wave
    osc.frequency.setValueAtTime(from, t)
    osc.frequency.exponentialRampToValueAtTime(to, t + dur)
    gain.gain.setValueAtTime(level, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(gain).connect(out)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  }

  private drum(sound: DrumSound, t: number, out: AudioNode, mul: number) {
    switch (sound) {
      case 'kick':
        this.pitchedHit(t, 150, 42, 0.35, 0.7 * mul, out)
        break
      case 'snare':
        this.noiseBurst(t, 0.18, 0.3 * mul, out, { type: 'bandpass', freq: 1900, q: 0.8 })
        this.pitchedHit(t, 220, 160, 0.08, 0.15 * mul, out, 'triangle')
        break
      case 'hat':
        this.noiseBurst(t, 0.04, 0.1 * mul, out, { type: 'highpass', freq: 7500 })
        break
      case 'shaker':
        this.noiseBurst(t, 0.05, 0.07 * mul, out, { type: 'highpass', freq: 5200 })
        break
      case 'guiro':
        this.noiseBurst(t, 0.09, 0.14 * mul, out, { type: 'bandpass', freq: 3200, q: 3 }, 'scrape')
        break
      case 'clave':
        this.pitchedHit(t, 2500, 2400, 0.05, 0.22 * mul, out)
        break
      case 'rim':
        this.pitchedHit(t, 1700, 1500, 0.03, 0.16 * mul, out, 'square')
        break
      case 'cowbell': {
        for (const f of [560, 845]) this.pitchedHit(t, f, f, 0.12, 0.06 * mul, out, 'square')
        break
      }
      case 'tom':
        this.pitchedHit(t, 240, 170, 0.18, 0.35 * mul, out)
        break
      case 'tamborim':
        this.pitchedHit(t, 900, 700, 0.05, 0.16 * mul, out, 'triangle')
        break
    }
  }
}

let engine: AudioEngine | null = null

export function getAudioEngine() {
  if (typeof window === 'undefined') return null
  if (!engine) engine = new AudioEngine()
  return engine
}

export function peekAudioEngine() {
  return engine
}

export type { AudioEngine }
