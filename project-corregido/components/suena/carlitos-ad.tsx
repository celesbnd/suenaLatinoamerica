'use client'

import Image from 'next/image'
import { cn } from '@/lib/utils'

export type PromoKind = 'carlitos' | 'carlitos-spotlight' | 'sancor'

interface PromoConfig {
  url: string
  kicker: string
  title: string
  body: string
  cta: string
  image: { src: string; alt: string; aspect: string; fit: 'cover' | 'contain' }
  frame: string
  bar: string
  ctaClass: string
  position: string
}

const PROMOS: Record<PromoKind, PromoConfig> = {
  carlitos: {
    url: 'www.carlitos-repara-radios.biz',
    kicker: '¡¡ATENCIÓN!! ¡¡NO ES BROMA!!',
    title: '¡Carlitos está a 2 km de tu ubicación y quiere arreglar tu radio!',
    body: 'Técnico certificado. 0 estrellas. Sin garantía. Viene igual.',
    cta: 'Haz clic aquí',
    image: {
      src: '/images/carlitos.jpg',
      alt: 'Carlitos, un hombre musculoso de pelo negro levantándose la camiseta negra, con pantalón cargo militar',
      aspect: 'aspect-[250/410]',
      fit: 'cover',
    },
    frame: 'rotate-[-2deg] bg-[#fff600] border-[#b6ff00]',
    bar: 'bg-[#ff00d4] text-white',
    ctaClass: 'bg-[#b6ff00] text-black',
    position: 'left-2 top-16 w-[min(560px,calc(100vw-1rem))]',
  },
  'carlitos-spotlight': {
    url: 'www.carlos-oliveira-show.net',
    kicker: 'EN VIVO · SOLO HOY',
    title: 'Carlos Oliveira bajo el reflector: ¡sintoniza tu radio con una sola mano!',
    body: 'Entradas gratis para los primeros 3 oyentes. Los demás también.',
    cta: 'Quiero mi entrada',
    image: {
      src: '/images/carlos-spotlight.webp',
      alt: 'Carlos Oliveira de pie bajo un reflector, con camiseta negra recortada, guantes sin dedos y pantalón cargo verde',
      aspect: 'aspect-[512/562]',
      fit: 'cover',
    },
    frame: 'rotate-[2deg] bg-[#0b0b0b] text-white border-[#00ffea]',
    bar: 'bg-[#00ffea] text-black',
    ctaClass: 'bg-[#ff2a2a] text-white',
    position: 'right-2 top-24 w-[min(320px,calc(100vw-1rem))]',
  },
  sancor: {
    url: 'www.sancor-seguros-de-radio.com.ar',
    kicker: 'OFERTA EXCLUSIVA',
    title: '¿Tu radio se derritió? ¡Asegurala con Sancor Seguros!',
    body: 'Cubrimos fusión de perillas, cumbia invasiva y técnicos musculosos no solicitados.',
    cta: 'Cotizar ya',
    image: {
      src: '/images/sancor-seguros.png',
      alt: 'Logo de Sancor Seguros en color magenta',
      aspect: 'aspect-[600/320]',
      fit: 'contain',
    },
    frame: 'rotate-[-1deg] bg-white text-black border-[#a3005f]',
    bar: 'bg-[#a3005f] text-white',
    ctaClass: 'bg-[#a3005f] text-white',
    position: 'bottom-6 left-1/2 -translate-x-1/2 w-[min(420px,calc(100vw-1rem))]',
  },
}

interface PromoAdProps {
  kind: PromoKind
  onClose: () => void
  onClickBait: () => void
}

export function PromoAd({ kind, onClose, onClickBait }: PromoAdProps) {
  const promo = PROMOS[kind]
  const titleId = `promo-${kind}-title`
  const stacked = kind !== 'carlitos'

  return (
    <div
      role="dialog"
      aria-labelledby={titleId}
      className={cn('fixed z-[70] border-[8px] neon-frame', promo.frame, promo.position)}
      style={{ fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar anuncio"
        className="absolute right-0.5 top-0.5 z-10 flex size-3 items-center justify-center bg-white text-[7px] leading-none text-neutral-400"
      >
        x
      </button>
      <div className={cn('flex items-center justify-between gap-2 px-3 py-1 text-xs font-bold', promo.bar)}>
        <span className="blink-hard shrink-0">PUBLICIDAD</span>
        <span className="truncate">{promo.url}</span>
      </div>
      <div className={cn('flex gap-4 p-4', stacked ? 'flex-col' : 'flex-col sm:flex-row sm:items-center')}>
        <div
          className={cn(
            'relative mx-auto shrink-0 overflow-hidden border-4 border-black bg-white',
            promo.image.aspect,
            stacked ? (kind === 'sancor' ? 'w-full max-w-[260px]' : 'w-40') : 'w-36 sm:w-44',
          )}
        >
          <Image
            src={promo.image.src}
            alt={promo.image.alt}
            fill
            sizes="260px"
            className={promo.image.fit === 'cover' ? 'object-cover' : 'object-contain p-2'}
          />
        </div>
        <div className="flex flex-col gap-3 text-center">
          <p className="blink-hard text-sm font-bold">{promo.kicker}</p>
          <h2 id={titleId} className="text-balance text-xl font-black uppercase leading-tight md:text-2xl">
            {promo.title}
          </h2>
          <p className="text-pretty text-sm">{promo.body}</p>
          <button
            type="button"
            onClick={onClickBait}
            className={cn(
              'blink-hard border-4 border-black px-4 py-2 text-lg font-black uppercase shadow-[6px_6px_0_#000]',
              promo.ctaClass,
            )}
          >
            {promo.cta}
          </button>
        </div>
      </div>
    </div>
  )
}
