'use client'

import { Power, Radio as RadioIcon, Volume2 } from 'lucide-react'
import { DECADES, type Decade } from '@/lib/music'
import { cn } from '@/lib/utils'
import { Knob } from './knob'
import { VuMeter } from './vu-meter'

interface RadioProps {
  chaos: boolean
  audioOn: boolean
  onToggleAudio: () => void
  countryName: string | null
  decade: Decade
  songTitle: string | null
  genreName: string | null
  layerCount: number
  volume: number
  interference: number
  onVolumeChange: (v: number) => void
  onVolumeDragStart: () => void
  onVolumeRelease: () => void
  onDecadeChange: (index: number) => void
  onInterferenceChange: (v: number) => void
}

export function Radio({
  chaos,
  audioOn,
  onToggleAudio,
  countryName,
  decade,
  songTitle,
  genreName,
  layerCount,
  volume,
  interference,
  onVolumeChange,
  onVolumeDragStart,
  onVolumeRelease,
  onDecadeChange,
  onInterferenceChange,
}: RadioProps) {
  const decadeIndex = DECADES.indexOf(decade)

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onToggleAudio}
        aria-pressed={audioOn}
        className={cn(
          'group flex w-full items-center justify-center gap-3 rounded-2xl border-4 border-era-border px-6 py-5 font-display text-xl uppercase tracking-wide shadow-[0_6px_0_var(--era-border)] transition-transform active:translate-y-1 active:shadow-none md:text-2xl',
          audioOn ? 'bg-era-accent-2 text-era-accent-fg' : 'bg-era-accent text-era-accent-fg',
        )}
      >
        {audioOn ? (
          <>
            <Volume2 className="size-7" aria-hidden="true" />
            Sonido activo · tocá para apagar
            <span className="relative flex size-3">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-era-accent-fg opacity-75" />
              <span className="relative inline-flex size-3 rounded-full bg-era-accent-fg" />
            </span>
          </>
        ) : (
          <>
            <Power className="size-7" aria-hidden="true" />
            Encender radio / Activar sonido
          </>
        )}
      </button>

      <section
        aria-label="Radio"
        className="relative overflow-hidden rounded-[28px] border-4 border-era-border bg-era-panel p-5 text-era-panel-fg shadow-[0_18px_40px_rgb(0_0_0/0.35)]"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RadioIcon className="size-5" aria-hidden="true" />
            <span className="font-display text-lg leading-none">Radio Continental</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn(
                'size-3 rounded-full border border-era-border',
                audioOn ? 'bg-era-accent-2 shadow-[0_0_10px_var(--era-accent-2)]' : 'bg-era-lcd',
              )}
            />
            <span className="font-lcd text-[10px] uppercase">{audioOn ? 'On air' : 'Off'}</span>
          </div>
        </div>

        <div
          className="rounded-xl border-2 border-era-border bg-era-lcd p-4 font-lcd text-era-lcd-fg shadow-[inset_0_0_18px_rgb(0_0_0/0.6)]"
          aria-live="polite"
        >
          <div className="flex items-center justify-between text-[11px] uppercase tracking-widest opacity-80">
            <span>{countryName ? `País: ${countryName}` : 'Sin señal'}</span>
            <span>Década {decade}</span>
          </div>
          <p className="mt-2 truncate text-lg font-bold md:text-xl">
            {!audioOn
              ? 'Encendé la radio para escuchar'
              : songTitle
                ? songTitle
                : 'Pasá el cursor por un país'}
          </p>
          <div className="mt-1 flex items-center justify-between text-[11px] uppercase opacity-80">
            <span>{genreName ?? '— — —'}</span>
            {chaos && <span className="blink-hard">{layerCount} capas sonando</span>}
          </div>
          <div className="relative mt-3 h-3 rounded-sm border border-era-lcd-fg/40">
            <span
              aria-hidden="true"
              className="absolute top-0 h-full w-1 bg-era-accent transition-all duration-300"
              style={{ left: `${8 + interference * 84}%` }}
            />
            <div className="flex h-full justify-between px-1 text-[7px] leading-3 opacity-60" aria-hidden="true">
              <span>88</span>
              <span>92</span>
              <span>96</span>
              <span>100</span>
              <span>104</span>
              <span>108</span>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <VuMeter active={audioOn} />
        </div>

        <div
          aria-hidden="true"
          className="mt-4 h-14 rounded-lg border-2 border-era-border opacity-80"
          style={{
            backgroundImage: 'radial-gradient(var(--era-border) 1.6px, transparent 2px)',
            backgroundSize: '8px 8px',
          }}
        />

        <div className="mt-4 grid grid-cols-3 gap-2">
          <Knob
            label="Volumen"
            value={volume}
            onChange={onVolumeChange}
            behavior={chaos ? 'chaos-slow' : 'smooth'}
            valueText={`${Math.round(volume * 100)}%`}
            onDragStart={onVolumeDragStart}
            onRelease={onVolumeRelease}
          />
          <Knob
            label="Época"
            value={decadeIndex / (DECADES.length - 1)}
            onChange={(v) => onDecadeChange(Math.round(v * (DECADES.length - 1)))}
            behavior={chaos ? 'chaos-random' : 'stepped'}
            steps={DECADES.length}
            ticks={DECADES}
            valueText={`Década ${decade}`}
          />
          <Knob
            label="Sintonía"
            value={interference}
            onChange={onInterferenceChange}
            behavior={chaos ? 'chaos-random' : 'smooth'}
            valueText={`Estática ${Math.round(interference * 100)}%`}
          />
        </div>
      </section>
    </div>
  )
}
