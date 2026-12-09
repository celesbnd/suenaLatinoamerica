'use client'

import { Skull, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export type Mode = 'functional' | 'chaos'

export function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  const chaos = mode === 'chaos'
  return (
    <div className="flex flex-col items-center gap-2">
      <span id="mode-label" className="text-xs font-bold uppercase tracking-[0.3em] text-era-muted">
        Modo de la experiencia
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={chaos}
        aria-labelledby="mode-label"
        onClick={() => onChange(chaos ? 'functional' : 'chaos')}
        className="relative grid w-full max-w-xl grid-cols-2 rounded-full border-4 border-era-border bg-era-panel p-1.5 text-era-panel-fg shadow-[0_6px_0_var(--era-border)] outline-none focus-visible:ring-4 focus-visible:ring-era-accent-2"
      >
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-y-1.5 left-1.5 w-[calc(50%-0.375rem)] rounded-full bg-era-accent transition-transform duration-300',
            chaos && 'translate-x-full',
          )}
        />
        <span
          className={cn(
            'relative z-10 flex items-center justify-center gap-2 px-3 py-3 text-xs font-bold uppercase md:text-sm',
            !chaos && 'text-era-accent-fg',
          )}
        >
          <Sparkles className="size-4 shrink-0" aria-hidden="true" />
          Modo funcional
        </span>
        <span
          className={cn(
            'relative z-10 flex items-center justify-center gap-2 px-3 py-3 text-xs font-bold uppercase md:text-sm',
            chaos && 'text-era-accent-fg',
          )}
        >
          <Skull className="size-4 shrink-0" aria-hidden="true" />
          Modo disfuncional (caos)
        </span>
      </button>
    </div>
  )
}
