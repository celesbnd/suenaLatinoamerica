import {
  Camera,
  CassetteTape,
  Disc,
  Disc3,
  Flower2,
  Gamepad2,
  Guitar,
  Headphones,
  Joystick,
  Laptop,
  MessageCircle,
  Monitor,
  Music,
  Radio,
  Save,
  Smartphone,
  Star,
  Tv,
  Tv2,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { Decade } from '@/lib/music'
import { cn } from '@/lib/utils'

const ERA_ITEMS: Record<Decade, { icon: LucideIcon; label: string }[]> = {
  '70s': [
    { icon: Disc3, label: 'Vinilo' },
    { icon: Radio, label: 'Radio a válvulas' },
    { icon: Flower2, label: 'Flower power' },
    { icon: Guitar, label: 'Rock nacional' },
    { icon: Tv, label: 'TV en blanco y negro' },
  ],
  '80s': [
    { icon: CassetteTape, label: 'Casete pirata' },
    { icon: Headphones, label: 'Walkman' },
    { icon: Joystick, label: 'Arcade' },
    { icon: Zap, label: 'Sintetizador' },
    { icon: Star, label: 'Neón' },
  ],
  '90s': [
    { icon: Disc, label: 'Compact disc' },
    { icon: Gamepad2, label: 'Consola' },
    { icon: Tv2, label: 'MTV Latino' },
    { icon: Save, label: 'Disquete' },
    { icon: Smartphone, label: 'Celular ladrillo' },
  ],
  '00s': [
    { icon: Monitor, label: 'PC de tubo' },
    { icon: MessageCircle, label: 'MSN' },
    { icon: Music, label: 'Reproductor MP3' },
    { icon: Camera, label: 'Fotolog' },
    { icon: Laptop, label: 'Cíber' },
  ],
}

export function EraDecor({ decade, chaos }: { decade: Decade; chaos: boolean }) {
  return (
    <ul
      aria-label={`Objetos de la década ${decade}`}
      className={cn(
        'mx-auto grid w-full max-w-4xl grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5',
        chaos && 'gap-5',
      )}
    >
      {ERA_ITEMS[decade].map(({ icon: Icon, label }, i) => (
        <li key={label} className={cn('flex justify-center', chaos && 'p-2')}>
          <div
            className={cn(
              'flex w-full items-center gap-2 rounded-2xl border-2 border-era-border bg-era-panel px-3 py-2 text-era-panel-fg',
              chaos ? 'chaos-jitter' : 'era-float',
            )}
            style={{ animationDelay: `${i * -0.7}s` }}
          >
            <Icon className="size-6 shrink-0 text-era-accent" aria-hidden="true" />
            <span className="truncate text-xs font-bold uppercase tracking-wide">{label}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
