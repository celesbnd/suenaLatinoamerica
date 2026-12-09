'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { MousePointer2, X } from 'lucide-react'
import { peekAudioEngine } from '@/lib/audio-engine'
import type { CountryId } from '@/lib/music'
import { PromoAd } from './carlitos-ad'

function useRecurringAd(firstDelay: number, reappearDelay: number) {
  const [visible, setVisible] = useState(false)
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    if (visible) return
    const timer = setTimeout(() => setVisible(true), cycle === 0 ? firstDelay : reappearDelay)
    return () => clearTimeout(timer)
  }, [visible, cycle, firstDelay, reappearDelay])

  const close = useCallback(() => {
    setVisible(false)
    setCycle((c) => c + 1)
  }, [])

  return [visible, close] as const
}

type PopupKind = 'iphone' | 'virus' | 'survey' | 'hot'

interface Popup {
  id: number
  kind: PopupKind
  x: number
  y: number
}

interface ChaosLayerProps {
  meltTargetId: string
  onCountryTouch: (id: CountryId) => void
  onExit: () => void
}

/** Dispara 1 de los 3 sonidos al azar (solo si la radio está encendida; el motor lo verifica). */
const playAdSound = () => {
  try {
    peekAudioEngine()?.playAdSound()
  } catch {
    // el sonido nunca debe romper la UI
  }
}

const POPUP_KINDS: PopupKind[] = ['iphone', 'virus', 'survey', 'hot']
const FLEE_RADIUS = 230
const MAX_POPUPS = 7

export function ChaosLayer({
  meltTargetId,
  onCountryTouch,
  onExit,
}: ChaosLayerProps) {
  const [showCarlitos, closeCarlitos] = useRecurringAd(3000, 5000)
  const [showSpotlight, closeSpotlight] = useRecurringAd(10000, 10000)
  const [showSancor, closeSancor] = useRecurringAd(15000, 15000)
  useEffect(() => {
    if (showCarlitos) playAdSound()
  }, [showCarlitos])
  useEffect(() => {
    if (showSpotlight) playAdSound()
  }, [showSpotlight])
  useEffect(() => {
    if (showSancor) playAdSound()
  }, [showSancor])
  const cursorRef = useRef<HTMLDivElement>(null)
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null)
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null)
  const real = useRef({ x: 200, y: 200 })
  const offset = useRef({ x: 0, y: 0, vx: 0, vy: 0 })
  const melt = useRef(0)
  const lastTouched = useRef<{ id: string | null; at: number }>({ id: null, at: 0 })
  const popupCounter = useRef(0)
  const [popups, setPopups] = useState<Popup[]>([])

  const callbacks = useRef({ onCountryTouch, onExit })
  callbacks.current = { onCountryTouch, onExit }

  const spawnPopups = useCallback((count: number) => {
    setPopups((current) => {
      const next = [...current]
      for (let i = 0; i < count; i++) {
        popupCounter.current++
        next.push({
          id: popupCounter.current,
          kind: POPUP_KINDS[Math.floor(Math.random() * POPUP_KINDS.length)],
          x: Math.random() * Math.max(40, window.innerWidth - 340),
          y: Math.random() * Math.max(40, window.innerHeight - 240),
        })
      }
      return next.slice(-MAX_POPUPS)
    })
    playAdSound()
  }, [])

  const closePopup = (id: number) => setPopups((current) => current.filter((p) => p.id !== id))

  const fakePosition = () => ({
    x: Math.min(window.innerWidth - 4, Math.max(0, real.current.x + offset.current.x)),
    y: Math.min(window.innerHeight - 4, Math.max(0, real.current.y + offset.current.y)),
  })

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('chaos-cursor')
    const target = document.getElementById(meltTargetId)

    const onMove = (e: PointerEvent) => {
      real.current = { x: e.clientX, y: e.clientY }
      melt.current = Math.min(90, melt.current + 0.06 + Math.hypot(e.movementX, e.movementY) * 0.004)
    }

    const redirect = (e: MouseEvent) => {
      if (!e.isTrusted) return
      const { x, y } = fakePosition()
      const el = document.elementFromPoint(x, y)
      e.preventDefault()
      e.stopPropagation()
      if (!el) return
      const init = { bubbles: true, cancelable: true, clientX: x, clientY: y, view: window }
      if (e.type === 'pointerdown') {
        el.dispatchEvent(new PointerEvent('pointerdown', { ...init, pointerId: 1, isPrimary: true }))
      } else {
        el.dispatchEvent(new MouseEvent('click', init))
        if (el instanceof HTMLElement) el.focus({ preventScroll: true })
      }
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') callbacks.current.onExit()
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', redirect, true)
    window.addEventListener('click', redirect, true)
    window.addEventListener('keydown', onKey)

    let frame = 0
    let tick = 0
    const loop = () => {
      tick++
      const o = offset.current
      o.vx = 0
      o.vy = 0
      o.x *= 0.8
      o.y *= 0.8
      const { x, y } = fakePosition()

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${x - 6}px, ${y - 4}px) rotate(${Math.sin(tick / 9) * 12}deg)`
      }

      const svg = document.getElementById('latam-map') as SVGSVGElement | null
      const ctm = svg?.getScreenCTM()
      if (svg && ctm) {
        svg.querySelectorAll<SVGPathElement>('[data-country]').forEach((path) => {
          const cx = Number(path.dataset.cx) * ctm.a + ctm.e
          const cy = Number(path.dataset.cy) * ctm.d + ctm.f
          const dx = cx - x
          const dy = cy - y
          const dist = Math.hypot(dx, dy) || 1
          if (dist < FLEE_RADIUS) {
            const closeness = 1 - dist / FLEE_RADIUS
            const scale = 1 - closeness * 0.85
            const push = (closeness * 140) / ctm.a
            path.classList.add('is-fleeing')
            path.style.transform = `translate(${(dx / dist) * push}px, ${(dy / dist) * push}px) scale(${Math.max(0.15, scale)})`
          } else if (path.style.transform) {
            path.style.transform = ''
          }
        })
      }

      const hit = document.elementFromPoint(x, y)
      const countryId = hit?.getAttribute('data-country')
      const now = performance.now()
      if (countryId && (countryId !== lastTouched.current.id || now - lastTouched.current.at > 1500)) {
        lastTouched.current = { id: countryId, at: now }
        callbacks.current.onCountryTouch(countryId as CountryId)
      }

      document.querySelectorAll<HTMLElement>('[data-flee]').forEach((btn) => {
        const rect = btn.getBoundingClientRect()
        const near = Math.hypot(rect.left + rect.width / 2 - x, rect.top + rect.height / 2 - y) < 70
        if (near && Math.random() < 0.85) {
          const jumpX = (Math.random() - 0.5) * 220
          const jumpY = (Math.random() - 0.5) * 160
          btn.style.transform = `translate(${jumpX}px, ${jumpY}px)`
        }
      })

      if (tick % 3 === 0) {
        const m = melt.current
        displacementRef.current?.setAttribute('scale', String(m))
        turbulenceRef.current?.setAttribute(
          'baseFrequency',
          `${0.004 + m * 0.00012} ${0.012 + Math.sin(tick / 40) * 0.004}`,
        )
        root.style.fontSize = `${Math.max(8, 16 - m * 0.09)}px`
        if (target) target.dataset.melt = String(Math.min(3, Math.floor(m / 25)))
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', redirect, true)
      window.removeEventListener('click', redirect, true)
      window.removeEventListener('keydown', onKey)
      root.classList.remove('chaos-cursor')
      root.style.fontSize = ''
      if (target) delete target.dataset.melt
      document.querySelectorAll<SVGPathElement>('[data-country]').forEach((path) => {
        path.style.transform = ''
        path.classList.remove('is-fleeing')
      })
    }
  }, [meltTargetId])

  useEffect(() => {
    const first = setTimeout(() => spawnPopups(1), 1200)
    const interval = setInterval(() => spawnPopups(1), 3500)
    return () => {
      clearTimeout(first)
      clearInterval(interval)
    }
  }, [spawnPopups])

  return (
    <>
      <svg aria-hidden="true" className="pointer-events-none fixed size-0">
        <filter id="melt-filter" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence ref={turbulenceRef} type="fractalNoise" baseFrequency="0.004 0.012" numOctaves={2} seed={3} result="noise" />
          <feDisplacementMap ref={displacementRef} in="SourceGraphic" in2="noise" scale={0} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      {popups.map((popup) => (
        <SpamPopup
          key={popup.id}
          popup={popup}
          onClose={() => closePopup(popup.id)}
          onBait={() => spawnPopups(2)}
        />
      ))}

      {showCarlitos && <PromoAd kind="carlitos" onClose={closeCarlitos} onClickBait={() => spawnPopups(3)} />}
      {showSpotlight && (
        <PromoAd kind="carlitos-spotlight" onClose={closeSpotlight} onClickBait={() => spawnPopups(3)} />
      )}
      {showSancor && <PromoAd kind="sancor" onClose={closeSancor} onClickBait={() => spawnPopups(2)} />}

      <p className="pointer-events-none fixed bottom-1 left-1 z-[80] bg-black px-1 text-[9px] text-[#b6ff00]">
        Esc = huir del caos
      </p>

      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100] will-change-transform"
      >
        <MousePointer2
          className="size-16 drop-shadow-[4px_4px_0_#ff00d4]"
          fill="#fff600"
          stroke="#120012"
          strokeWidth={1.5}
        />
      </div>
    </>
  )
}

const POPUP_COPY: Record<PopupKind, { title: string; body: string; cta: string; color: string }> = {
  iphone: {
    title: 'FELICITACIONES!!!',
    body: '¡¡GANASTE UN IPHONE 4!! Sos el visitante 1.000.000 de esta radio.',
    cta: 'RECLAMAR AHORA',
    color: '#00ffea',
  },
  virus: {
    title: 'ALERTA DE SEGURIDAD',
    body: 'TU PC TIENE 482 VIRUS. Tu radio podría explotar en 3... 2...',
    cta: 'ESCANEAR YA',
    color: '#ff2a2a',
  },
  survey: {
    title: 'Encuesta obligatoria',
    body: '¿Qué tan satisfecho estás con el caos? Respondé para continuar.',
    cta: 'SÍ',
    color: '#fff600',
  },
  hot: {
    title: 'Cumbias calientes en tu zona',
    body: 'Hay 7 bandas de cumbia esperando a 300 metros. ¡Descargá el ringtone!',
    cta: 'DESCARGAR .MID',
    color: '#ff00d4',
  },
}

function SpamPopup({ popup, onClose, onBait }: { popup: Popup; onClose: () => void; onBait: () => void }) {
  const copy = POPUP_COPY[popup.kind]
  return (
    <div
      role="alertdialog"
      aria-label={copy.title}
      className="fixed z-[60] w-[300px] border-2 border-black bg-[#c0c0c0] text-black shadow-[6px_6px_0_#000]"
      style={{ left: popup.x, top: popup.y, fontFamily: "'Comic Sans MS', 'Comic Sans', cursive" }}
    >
      <div className="flex items-center justify-between px-2 py-1 text-xs font-bold text-white" style={{ background: '#000080' }}>
        <span className="truncate">{copy.title}</span>
        <button
          type="button"
          data-flee
          onClick={onClose}
          aria-label="Cerrar ventana"
          className="flex items-center gap-1 border border-black bg-[#c0c0c0] px-1 text-[10px] text-black transition-transform duration-100"
        >
          Cerrar <X className="size-3" aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-col gap-3 p-3">
        <p className="blink-hard text-lg font-black" style={{ color: copy.color, textShadow: '1px 1px 0 #000' }}>
          {copy.title}
        </p>
        <p className="text-sm">{copy.body}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onBait}
            className="flex-1 border-2 border-black px-2 py-1 text-sm font-black"
            style={{ background: copy.color }}
          >
            {copy.cta}
          </button>
          {popup.kind === 'survey' && (
            <button type="button" onClick={onBait} className="flex-1 border-2 border-black bg-white px-2 py-1 text-sm font-black">
              TAMBIÉN SÍ
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
