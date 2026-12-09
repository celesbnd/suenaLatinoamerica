'use client'

import { useEffect, useRef } from 'react'
import { peekAudioEngine } from '@/lib/audio-engine'

const BAR_COUNT = 14

export function VuMeter({ active }: { active: boolean }) {
  const barsRef = useRef<(HTMLSpanElement | null)[]>([])
  const needleRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!active) {
      barsRef.current.forEach((bar) => bar && (bar.style.transform = 'scaleY(0.06)'))
      if (needleRef.current) needleRef.current.style.transform = 'rotate(-50deg)'
      return
    }
    let frame = 0
    let smoothed = 0
    const loop = () => {
      const engine = peekAudioEngine()
      if (engine) {
        const bands = engine.getBands(BAR_COUNT)
        bands.forEach((b, i) => {
          const bar = barsRef.current[i]
          if (bar) bar.style.transform = `scaleY(${Math.max(0.06, Math.min(1, b * 1.4))})`
        })
        smoothed = smoothed * 0.8 + engine.getLevel() * 0.2
        if (needleRef.current) needleRef.current.style.transform = `rotate(${-50 + smoothed * 100}deg)`
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [active])

  return (
    <div className="flex items-end gap-3" aria-hidden="true">
      <div className="relative h-12 w-20 overflow-hidden rounded-t-full border-2 border-era-border bg-era-lcd">
        <span className="absolute left-2 top-2 font-lcd text-[8px] text-era-lcd-fg/70">VU</span>
        <span className="absolute right-2 top-2 font-lcd text-[8px] text-era-accent">+3</span>
        <span
          ref={needleRef}
          className="absolute bottom-0 left-1/2 h-10 w-0.5 origin-bottom bg-era-accent transition-transform duration-75"
          style={{ transform: 'rotate(-50deg)' }}
        />
      </div>
      <div className="flex h-12 flex-1 items-end gap-0.5 rounded-sm border-2 border-era-border bg-era-lcd p-1">
        {Array.from({ length: BAR_COUNT }, (_, i) => (
          <span
            key={i}
            ref={(el) => {
              barsRef.current[i] = el
            }}
            className="h-full flex-1 origin-bottom rounded-[1px]"
            style={{
              transform: 'scaleY(0.06)',
              background:
                i > BAR_COUNT * 0.75
                  ? 'var(--era-accent)'
                  : i > BAR_COUNT * 0.5
                    ? 'var(--era-accent-2)'
                    : 'var(--era-lcd-fg)',
            }}
          />
        ))}
      </div>
    </div>
  )
}
