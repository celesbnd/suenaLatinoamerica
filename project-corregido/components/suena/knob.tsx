'use client'

import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export type KnobBehavior = 'smooth' | 'stepped' | 'chaos-random' | 'chaos-slow'

interface KnobProps {
  label: string
  value: number
  onChange: (value: number) => void
  behavior: KnobBehavior
  steps?: number
  valueText: string
  ticks?: string[]
  onDragStart?: () => void
  onRelease?: () => void
}

const MIN_ANGLE = -135
const MAX_ANGLE = 135
const SPAN = MAX_ANGLE - MIN_ANGLE

/** Máximo que puede avanzar el volumen por cada evento de puntero en modo caos (exasperante). */
const CHAOS_SLOW_STEP = 0.0025

/**
 * Ángulo del puntero respecto al centro geométrico del botón, en grados:
 * 0 = arriba, positivo = sentido horario, rango (-180, 180].
 */
function pointerAngle(el: HTMLElement, clientX: number, clientY: number) {
  const rect = el.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90
}

/** Convierte un ángulo de puntero en un valor 0..1 evitando saltos al cruzar la zona muerta inferior. */
function angleToValue(angle: number, previous: number) {
  let a = angle
  if (a > 180) a -= 360
  if (a >= MIN_ANGLE && a <= MAX_ANGLE) {
    const next = (a - MIN_ANGLE) / SPAN
    // un salto enorme significa que el puntero cruzó la zona muerta: nos quedamos en el tope más cercano
    if (Math.abs(next - previous) > 0.6) return previous >= 0.5 ? 1 : 0
    return next
  }
  return previous >= 0.5 ? 1 : 0
}

export function Knob({
  label,
  value,
  onChange,
  behavior,
  steps,
  valueText,
  ticks,
  onDragStart,
  onRelease,
}: KnobProps) {
  const [spin, setSpin] = useState(0)
  const [dragging, setDragging] = useState(false)
  const knobRef = useRef<HTMLDivElement>(null)
  const latest = useRef({ value, behavior, onChange, onRelease })
  latest.current = { value, behavior, onChange, onRelease }

  const quantize = (v: number) => {
    const clamped = Math.min(1, Math.max(0, v))
    if (!steps) return clamped
    return Math.round(clamped * (steps - 1)) / (steps - 1)
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    const el = knobRef.current
    if (!el) return
    setDragging(true)
    onDragStart?.()
    let current = latest.current.value
    let lastX = event.clientX
    let lastY = event.clientY

    const apply = (clientX: number, clientY: number) => {
      const state = latest.current
      if (state.behavior === 'chaos-random') {
        // 1px de movimiento = 50 giros al azar
        if (Math.hypot(clientX - lastX, clientY - lastY) < 1) return
        lastX = clientX
        lastY = clientY
        setSpin((s) => (s + (Math.random() - 0.5) * 360 * 50) % 3600)
        state.onChange(quantize(Math.random()))
        return
      }
      const target = angleToValue(pointerAngle(el, clientX, clientY), current)
      if (state.behavior === 'chaos-slow') {
        const delta = Math.max(-CHAOS_SLOW_STEP, Math.min(CHAOS_SLOW_STEP, target - current))
        current = Math.min(1, Math.max(0, current + delta))
      } else {
        current = target
      }
      const next = quantize(current)
      if (next !== state.value) state.onChange(next)
    }

    apply(event.clientX, event.clientY)

    const move = (e: PointerEvent) => apply(e.clientX, e.clientY)

    const up = () => {
      setDragging(false)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      latest.current.onRelease?.()
    }

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const stepSize = steps ? 1 / (steps - 1) : 0.05
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
      event.preventDefault()
      onChange(quantize(value + stepSize))
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
      event.preventDefault()
      onChange(quantize(value - stepSize))
    }
  }

  const angle = -135 + value * 270 + spin

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex size-24 items-center justify-center">
        {ticks?.map((tick, i) => {
          const tickAngle = -135 + (i / (ticks.length - 1)) * 270
          return (
            <span
              key={tick}
              aria-hidden="true"
              className="absolute text-[10px] font-bold text-era-panel-fg/80"
              style={{
                transform: `rotate(${tickAngle}deg) translateY(-46px) rotate(${-tickAngle}deg)`,
              }}
            >
              {tick}
            </span>
          )
        })}
        <div
          ref={knobRef}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(value * 100)}
          aria-valuetext={valueText}
          onPointerDown={handlePointerDown}
          onKeyDown={handleKeyDown}
          className={cn(
            'relative size-16 cursor-grab touch-none rounded-full border-2 border-era-border shadow-[inset_0_-6px_10px_rgb(0_0_0/0.35),0_6px_12px_rgb(0_0_0/0.35)] outline-none focus-visible:ring-4 focus-visible:ring-era-accent-2',
            dragging && 'cursor-grabbing',
          )}
          style={{
            background:
              'radial-gradient(circle at 35% 30%, rgb(255 255 255 / 0.55), transparent 45%), conic-gradient(from 0deg, var(--era-accent), var(--era-accent-2), var(--era-accent))',
          }}
        >
          <div
            className={cn(
              'absolute inset-1.5 origin-center overflow-hidden rounded-full bg-era-panel',
              behavior === 'chaos-random' ? 'transition-transform duration-300' : 'transition-transform duration-75',
            )}
            style={{ transform: `rotate(${angle}deg)` }}
          >
            <span className="absolute left-1/2 top-1 h-4 w-1.5 -translate-x-1/2 rounded-full bg-era-accent-2" />
          </div>
        </div>
      </div>
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-era-panel-fg">{label}</p>
        <p className="font-lcd text-[11px] text-era-panel-fg/75">{valueText}</p>
      </div>
    </div>
  )
}
