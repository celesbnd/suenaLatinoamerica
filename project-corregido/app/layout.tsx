import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Audiowide, Nunito, Permanent_Marker, Shrikhand, Space_Mono } from 'next/font/google'
import './globals.css'

const shrikhand = Shrikhand({ weight: '400', subsets: ['latin'], variable: '--font-shrikhand' })
const audiowide = Audiowide({ weight: '400', subsets: ['latin'], variable: '--font-audiowide' })
const marker = Permanent_Marker({ weight: '400', subsets: ['latin'], variable: '--font-marker' })
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' })
const spaceMono = Space_Mono({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-space-mono' })

export const metadata: Metadata = {
  title: 'Suena LatinoAmérica — Radio interactiva',
  description:
    'Recorré el mapa de Latinoamérica y escuchá cumbia, rock nacional, samba, salsa, boleros y más, década por década. O animate al Modo Caos.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#ead9b5',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      className={`${shrikhand.variable} ${audiowide.variable} ${marker.variable} ${nunito.variable} ${spaceMono.variable}`}
    >
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
