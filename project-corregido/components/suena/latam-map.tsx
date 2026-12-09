'use client'

import { memo } from 'react'
import type { MapData } from '@/lib/map-data'
import type { CountryId } from '@/lib/music'
import { cn } from '@/lib/utils'

interface LatamMapProps {
  data: MapData
  activeCountry: CountryId | null
  touchedCountries: Set<CountryId>
  pointerEnabled: boolean
  onCountry: (id: CountryId) => void
}

function LatamMapImpl({ data, activeCountry, touchedCountries, pointerEnabled, onCountry }: LatamMapProps) {
  const active = data.countries.find((c) => c.id === activeCountry)

  return (
    <svg
      id="latam-map"
      viewBox={`0 0 ${data.width} ${data.height}`}
      className="h-auto w-full max-h-[78vh]"
      role="group"
      aria-label="Mapa de Latinoamérica. Elegí un país para escuchar su música."
    >
      <defs>
        <filter id="country-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {data.countries.map((country) => {
        if (!country.id) {
          return (
            <path
              key={country.key}
              d={country.d}
              fill="var(--era-land-context)"
              stroke="var(--era-border)"
              strokeOpacity={0.25}
              strokeWidth={0.6}
              aria-hidden="true"
              pointerEvents="none"
            />
          )
        }
        const id = country.id
        const isActive = id === activeCountry
        const isTouched = touchedCountries.has(id)
        return (
          <path
            key={country.key}
            d={country.d}
            data-country={id}
            data-cx={country.cx}
            data-cy={country.cy}
            role="button"
            tabIndex={0}
            aria-label={`${country.name}${isActive ? ' (sonando)' : ''}`}
            aria-pressed={isActive}
            className={cn('country-path cursor-pointer outline-none focus-visible:brightness-125')}
            fill={isActive ? 'var(--era-active)' : isTouched ? 'var(--era-accent-2)' : 'var(--era-land)'}
            stroke="var(--era-border)"
            strokeWidth={isActive ? 1.8 : 0.9}
            filter={isActive ? 'url(#country-glow)' : undefined}
            onMouseEnter={pointerEnabled ? () => onCountry(id) : undefined}
            onClick={() => onCountry(id)}
            onFocus={pointerEnabled ? () => onCountry(id) : undefined}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onCountry(id)
              }
            }}
          />
        )
      })}
      {active && (
        <g pointerEvents="none" aria-hidden="true">
          <rect
            x={active.cx - 70}
            y={active.cy - 44}
            width={140}
            height={28}
            rx={14}
            fill="var(--era-panel)"
            stroke="var(--era-border)"
            strokeWidth={1.5}
          />
          <text
            x={active.cx}
            y={active.cy - 25}
            textAnchor="middle"
            fontSize={15}
            fontWeight={700}
            fill="var(--era-panel-fg)"
            style={{ fontFamily: 'var(--era-display)' }}
          >
            {active.name}
          </text>
        </g>
      )}
    </svg>
  )
}

export const LatamMap = memo(LatamMapImpl)
