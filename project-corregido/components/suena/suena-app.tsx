'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { getAudioEngine } from '@/lib/audio-engine'
import type { MapData } from '@/lib/map-data'
import { COUNTRY_BY_ID, DECADES, getSongInfo, type CountryId, type Decade } from '@/lib/music'
import { cn } from '@/lib/utils'
import { ChaosLayer } from './chaos-layer'
import { EraDecor } from './era-decor'
import { LatamMap } from './latam-map'
import { ModeSwitch, type Mode } from './mode-switch'
import { Radio } from './radio'

const ERA_TAGLINES: Record<Decade, string> = {
  '70s': 'Vinilo, válvulas y sobremesa en la cocina.',
  '80s': 'Sintetizadores, neón y casete pirata.',
  '90s': 'MTV Latino, flanelas y walkman con pilas gastadas.',
  '00s': 'Winamp, MSN y burbujas de cristal.',
}

const ROOT_ID = 'suena-root'

export function SuenaApp({ mapData }: { mapData: MapData }) {
  const [mode, setMode] = useState<Mode>('functional')
  const [decade, setDecade] = useState<Decade>('80s')
  const [volume, setVolume] = useState(0.5)
  const [interference, setInterference] = useState(0.2)
  const [audioOn, setAudioOn] = useState(false)
  const [country, setCountry] = useState<CountryId | null>(null)
  const [touched, setTouched] = useState<Set<CountryId>>(() => new Set())
  const [layerCount, setLayerCount] = useState(0)
  const volumeDecay = useRef<ReturnType<typeof setInterval> | null>(null)

  const chaos = mode === 'chaos'

  const handleCountry = useCallback(
    (id: CountryId) => {
      const engine = getAudioEngine()
      engine?.resumeIfSuspended()
      setCountry(id)
      if (chaos) {
        setTouched((prev) => new Set(prev).add(id))
        if (engine?.activated) {
          engine.addChaosLayer(id, decade)
          setLayerCount((n) => Math.min(9, n + 1))
        }
      } else if (engine?.activated) {
        engine.playExclusive(id, decade)
      }
    },
    [chaos, decade],
  )

  const handleToggleAudio = async () => {
    const engine = getAudioEngine()
    if (!engine) return
    if (audioOn) {
      // segundo clic: apagamos pistas, fondo, efectos y suspendemos el AudioContext
      stopVolumeDecay()
      engine.deactivate()
      setAudioOn(false)
      setLayerCount(0)
      return
    }
    try {
      await engine.activate()
      engine.setVolume(volume)
      engine.setInterference(interference)
      setAudioOn(true)
      if (chaos) engine.startLullaby()
      else if (country) engine.playExclusive(country, decade)
    } catch {
      setAudioOn(false)
    }
  }

  const handleDecade = (index: number) => {
    const next = DECADES[Math.max(0, Math.min(DECADES.length - 1, index))]
    if (next === decade) return
    setDecade(next)
    const engine = getAudioEngine()
    if (!chaos && engine?.activated && country) engine.playExclusive(country, next)
  }

  const handleVolume = (v: number) => {
    setVolume(v)
    getAudioEngine()?.setVolume(v)
  }

  const handleInterference = (v: number) => {
    setInterference(v)
    getAudioEngine()?.setInterference(v)
  }

  const stopVolumeDecay = () => {
    if (volumeDecay.current) clearInterval(volumeDecay.current)
    volumeDecay.current = null
  }

  const handleVolumeRelease = () => {
    if (!chaos) return
    stopVolumeDecay()
    volumeDecay.current = setInterval(() => {
      setVolume((v) => {
        const next = Math.max(0.08, v - 0.01)
        getAudioEngine()?.setVolume(next)
        if (next <= 0.08) stopVolumeDecay()
        return next
      })
    }, 120)
  }

  const handleMode = (next: Mode) => {
    if (next === mode) return
    const engine = getAudioEngine()
    stopVolumeDecay()
    setMode(next)
    setLayerCount(0)
    setTouched(new Set())
    if (!engine?.activated) return
    if (next === 'chaos') {
      engine.stopAll()
      engine.startLullaby()
    } else {
      engine.stopAll()
      if (country) engine.playExclusive(country, decade)
    }
  }

  useEffect(() => () => stopVolumeDecay(), [])

  const song = country ? getSongInfo(country, decade) : null

  return (
    <div
      id={ROOT_ID}
      className={cn('era-root min-h-dvh', chaos ? 'chaos' : `era-${decade}`)}
    >
      <div
        className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:px-8 md:py-8"
        style={chaos ? { filter: 'url(#melt-filter)' } : undefined}
      >
        <header className="flex flex-col items-center gap-5 text-center">
          <ModeSwitch mode={mode} onChange={handleMode} />
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-5xl leading-none text-balance md:text-7xl">
              Suena <span className="text-era-accent">LatinoAmérica</span>
            </h1>
            <p className="text-pretty text-sm text-era-muted md:text-base">
              {chaos
                ? 'Nada funciona. Todo suena. Bienvenido al caos.'
                : `${ERA_TAGLINES[decade]} Pasá el cursor por un país para sintonizar su música.`}
            </p>
          </div>
        </header>

        <EraDecor decade={decade} chaos={chaos} />

        <main className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
          <section
            aria-label="Mapa interactivo"
            className="rounded-[28px] border-4 border-era-border bg-era-panel/20 p-3 md:p-5"
          >
            <LatamMap
              data={mapData}
              activeCountry={country}
              touchedCountries={touched}
              pointerEnabled={!chaos}
              onCountry={handleCountry}
            />
          </section>

          <div className="flex flex-col gap-4 lg:sticky lg:top-6">
            <Radio
              chaos={chaos}
              audioOn={audioOn}
              onToggleAudio={handleToggleAudio}
              countryName={country ? COUNTRY_BY_ID[country].name : null}
              decade={decade}
              songTitle={song?.title ?? null}
              genreName={song?.genreName ?? null}
              layerCount={layerCount}
              volume={volume}
              interference={interference}
              onVolumeChange={handleVolume}
              onVolumeDragStart={stopVolumeDecay}
              onVolumeRelease={handleVolumeRelease}
              onDecadeChange={handleDecade}
              onInterferenceChange={handleInterference}
            />
            <p className="text-center text-xs text-era-muted">
              {chaos
                ? 'Tip: el cursor tiene vida propia. Presioná Esc si necesitás escapar.'
                : 'Girá las perillas arrastrando o con las flechas del teclado.'}
            </p>
          </div>
        </main>

        <footer className="mt-4 flex flex-col items-center gap-1 border-t-4 border-era-border pt-4 text-center text-sm text-era-muted">
          <p className="font-bold uppercase tracking-widest">Interfaces Gráficas y Diseño Web</p>
          <p>
            Integrantes: <span className="text-era-accent">Celeste Tirado</span> ·{' '}
            <span className="text-era-accent">Alan Fernández</span> ·{' '}
            <span className="text-era-accent">Brisa Sandoval</span>
          </p>
        </footer>
      </div>

      {chaos && (
        <ChaosLayer
          meltTargetId={ROOT_ID}
          onCountryTouch={handleCountry}
          onExit={() => handleMode('functional')}
        />
      )}
    </div>
  )
}
