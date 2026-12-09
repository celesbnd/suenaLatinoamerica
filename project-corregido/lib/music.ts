import { getRealTrack } from './real-tracks'

export type Decade = '70s' | '80s' | '90s' | '00s'
export const DECADES: Decade[] = ['70s', '80s', '90s', '00s']

export type CountryId =
  | 'MX'
  | 'CO'
  | 'VE'
  | 'PE'
  | 'BR'
  | 'BO'
  | 'CL'
  | 'AR'
  | 'UY'
  | 'PY'
  | 'EC'
  | 'CU'
  | 'PR'

export type GenreId =
  | 'cumbia'
  | 'rock'
  | 'pop'
  | 'samba'
  | 'bossa'
  | 'salsa'
  | 'son'
  | 'reggaeton'
  | 'bolero'
  | 'ranchera'
  | 'huayno'
  | 'cueca'
  | 'candombe'
  | 'guarania'
  | 'polka'
  | 'joropo'
  | 'merengue'
  | 'vallenato'

export type DrumSound =
  | 'kick'
  | 'snare'
  | 'hat'
  | 'guiro'
  | 'clave'
  | 'cowbell'
  | 'shaker'
  | 'tom'
  | 'tamborim'
  | 'rim'

export type LeadType = 'default' | 'pluck' | 'flute' | 'accordion' | 'brass' | 'box'

interface GenreSpec {
  name: string
  bpm: number
  steps: number
  scale: number[]
  root: number
  progression: number[]
  drums: { sound: DrumSound; pattern: string; gain?: number }[]
  bass: string
  chords?: string
  chordDur?: number
  seventh?: boolean
  melody: string
  arpeggio?: boolean
  lead: LeadType
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11]
const MINOR = [0, 2, 3, 5, 7, 8, 10]
const HARM_MINOR = [0, 2, 3, 5, 7, 8, 11]

const GENRES: Record<GenreId, GenreSpec> = {
  cumbia: {
    name: 'Cumbia',
    bpm: 96,
    steps: 16,
    scale: HARM_MINOR,
    root: 57,
    progression: [0, 4, 0, 4],
    drums: [
      { sound: 'kick', pattern: 'x.......x.......' },
      { sound: 'rim', pattern: '....x.......x...', gain: 0.8 },
      { sound: 'guiro', pattern: 'x.xxx.xxx.xxx.xx' },
      { sound: 'hat', pattern: '..x...x...x...x.' },
    ],
    bass: '1...5...1...5...',
    chords: '..x...x...x...x.',
    chordDur: 1,
    melody: 'x.x.x.xx..x.x.x.',
    lead: 'accordion',
  },
  rock: {
    name: 'Rock Nacional',
    bpm: 124,
    steps: 16,
    scale: MINOR,
    root: 52,
    progression: [0, 5, 6, 4],
    drums: [
      { sound: 'kick', pattern: 'x.....x.x.......' },
      { sound: 'snare', pattern: '....x.......x...' },
      { sound: 'hat', pattern: 'x.x.x.x.x.x.x.x.' },
    ],
    bass: '1.1.1.1.1.1.8.1.',
    chords: 'x.......x.......',
    melody: 'x..x..x.x...x.x.',
    lead: 'default',
  },
  pop: {
    name: 'Pop Rock',
    bpm: 116,
    steps: 16,
    scale: MAJOR,
    root: 57,
    progression: [0, 4, 5, 3],
    drums: [
      { sound: 'kick', pattern: 'x...x...x...x...' },
      { sound: 'snare', pattern: '....x.......x...' },
      { sound: 'hat', pattern: 'x.x.x.x.x.x.x.x.' },
    ],
    bass: '1...1.5.1...1.5.',
    chords: 'x...x...x...x...',
    melody: 'x.x...x.x.x...x.',
    lead: 'default',
  },
  samba: {
    name: 'Samba',
    bpm: 104,
    steps: 16,
    scale: MAJOR,
    root: 60,
    progression: [1, 4, 0, 0],
    drums: [
      { sound: 'kick', pattern: 'x.......x.......' },
      { sound: 'tom', pattern: '....x.......x...' },
      { sound: 'tamborim', pattern: 'x.xx.x.xx.x.x.x.' },
      { sound: 'shaker', pattern: 'xxxxxxxxxxxxxxxx', gain: 0.7 },
    ],
    bass: '1..5..1.1..5..1.',
    chords: '..x..x...x..x...',
    chordDur: 1,
    melody: 'x.x.xx.x.x.xx...',
    lead: 'pluck',
  },
  bossa: {
    name: 'Bossa Nova',
    bpm: 74,
    steps: 16,
    scale: MAJOR,
    root: 57,
    progression: [0, 1, 4, 0],
    drums: [
      { sound: 'kick', pattern: 'x.....x.x.....x.', gain: 0.6 },
      { sound: 'rim', pattern: 'x..x..x...x..x..' },
      { sound: 'shaker', pattern: 'x.x.x.x.x.x.x.x.', gain: 0.6 },
    ],
    bass: '1.....5.1.....5.',
    chords: 'x..x..x...x..x..',
    chordDur: 2,
    seventh: true,
    melody: 'x...x..x..x.....',
    lead: 'flute',
  },
  salsa: {
    name: 'Salsa',
    bpm: 98,
    steps: 16,
    scale: HARM_MINOR,
    root: 57,
    progression: [0, 3, 4, 0],
    drums: [
      { sound: 'clave', pattern: 'x..x..x...x.x...' },
      { sound: 'cowbell', pattern: 'x.x.x.x.x.x.x.x.' },
      { sound: 'tom', pattern: '......x.x.....x.' },
    ],
    bass: '...1..5....1..5.',
    chords: 'x.x.x.xx.x.x.xx.',
    chordDur: 1,
    melody: 'x...x.x.x...x.x.',
    lead: 'brass',
  },
  son: {
    name: 'Son Cubano',
    bpm: 86,
    steps: 16,
    scale: MAJOR,
    root: 55,
    progression: [0, 4, 4, 0],
    drums: [
      { sound: 'clave', pattern: '..x.x...x..x..x.' },
      { sound: 'tom', pattern: '......x.x.....x.' },
      { sound: 'shaker', pattern: 'x.xx.x.xx.xx.x.x', gain: 0.6 },
    ],
    bass: '...1..5....1..5.',
    chords: 'x..x..x.x..x..x.',
    chordDur: 1,
    melody: 'x.x.xx..x.x.x...',
    lead: 'pluck',
  },
  reggaeton: {
    name: 'Reggaetón',
    bpm: 92,
    steps: 16,
    scale: MINOR,
    root: 57,
    progression: [0, 5, 2, 6],
    drums: [
      { sound: 'kick', pattern: 'x...x...x...x...' },
      { sound: 'snare', pattern: '...x..x....x..x.' },
      { sound: 'hat', pattern: '..x...x...x...x.' },
    ],
    bass: '1.......1.....5.',
    chords: 'x.......x.......',
    melody: 'x.x.x...x.x.x...',
    lead: 'default',
  },
  bolero: {
    name: 'Bolero',
    bpm: 74,
    steps: 16,
    scale: HARM_MINOR,
    root: 57,
    progression: [0, 3, 4, 0],
    drums: [
      { sound: 'kick', pattern: 'x.......x.......', gain: 0.5 },
      { sound: 'shaker', pattern: 'x.xx.x.xx.xx.x.x', gain: 0.7 },
      { sound: 'tom', pattern: 'x..x..x.x..x..x.', gain: 0.5 },
    ],
    bass: '1.......5.......',
    chords: '..x.x...x.x...x.',
    chordDur: 2,
    melody: 'x.....x.x...x...',
    lead: 'flute',
  },
  ranchera: {
    name: 'Ranchera',
    bpm: 150,
    steps: 12,
    scale: MAJOR,
    root: 55,
    progression: [0, 4, 4, 0],
    drums: [
      { sound: 'kick', pattern: 'x...........' },
      { sound: 'rim', pattern: '....x...x...' },
    ],
    bass: '1...........',
    chords: '....x...x...',
    chordDur: 2,
    melody: 'x...x.x.x...',
    lead: 'brass',
  },
  huayno: {
    name: 'Huayno',
    bpm: 112,
    steps: 16,
    scale: MINOR,
    root: 57,
    progression: [0, 2, 6, 0],
    drums: [
      { sound: 'kick', pattern: 'x..x....x..x....' },
      { sound: 'shaker', pattern: 'x.x.x.x.x.x.x.x.' },
    ],
    bass: '1..5....1..5....',
    melody: 'x.xx.xx.x.xx.xx.',
    lead: 'flute',
  },
  cueca: {
    name: 'Cueca',
    bpm: 120,
    steps: 12,
    scale: MAJOR,
    root: 57,
    progression: [0, 4, 4, 0],
    drums: [
      { sound: 'kick', pattern: 'x.....x.....' },
      { sound: 'clave', pattern: 'x..x..x..x..' },
    ],
    bass: '1.....5.....',
    chords: 'x..x..x..x..',
    chordDur: 1,
    melody: 'x.xx.xx.x.x.',
    lead: 'pluck',
  },
  candombe: {
    name: 'Candombe',
    bpm: 112,
    steps: 16,
    scale: MINOR,
    root: 57,
    progression: [0, 3, 0, 4],
    drums: [
      { sound: 'kick', pattern: 'x...x.x.x.....x.' },
      { sound: 'tom', pattern: 'x.xxx.xxx.xxx.xx', gain: 0.5 },
      { sound: 'clave', pattern: 'x..x..x...x.x...' },
    ],
    bass: '1...1.5.1...1.5.',
    chords: '..x...x...x...x.',
    chordDur: 1,
    melody: 'x...x.xx..x.x...',
    lead: 'default',
  },
  guarania: {
    name: 'Guarania',
    bpm: 84,
    steps: 12,
    scale: MAJOR,
    root: 57,
    progression: [0, 3, 4, 0],
    drums: [{ sound: 'kick', pattern: 'x...........', gain: 0.5 }],
    bass: '1...5...5...',
    chords: '....x...x...',
    chordDur: 2,
    melody: 'x.x.x.x.x.x.',
    arpeggio: true,
    lead: 'pluck',
  },
  polka: {
    name: 'Polca Paraguaya',
    bpm: 150,
    steps: 12,
    scale: MAJOR,
    root: 57,
    progression: [0, 4, 4, 0],
    drums: [
      { sound: 'kick', pattern: 'x.....x.....' },
      { sound: 'shaker', pattern: 'x.xx.xx.xx.x' },
    ],
    bass: '1...5...5...',
    chords: '....x...x...',
    chordDur: 1,
    melody: 'x.xxx.x.xxx.',
    arpeggio: true,
    lead: 'pluck',
  },
  joropo: {
    name: 'Joropo',
    bpm: 170,
    steps: 12,
    scale: MINOR,
    root: 57,
    progression: [0, 6, 5, 4],
    drums: [
      { sound: 'shaker', pattern: 'x.xx.xx.xx.x' },
      { sound: 'kick', pattern: 'x.....x.....', gain: 0.6 },
    ],
    bass: '1.....5..1..',
    melody: 'xxxxxxxxxxxx',
    arpeggio: true,
    lead: 'pluck',
  },
  merengue: {
    name: 'Merengue',
    bpm: 128,
    steps: 16,
    scale: MAJOR,
    root: 60,
    progression: [0, 4, 4, 0],
    drums: [
      { sound: 'kick', pattern: 'x...x...x...x...' },
      { sound: 'shaker', pattern: 'xxxxxxxxxxxxxxxx', gain: 0.7 },
      { sound: 'tom', pattern: '...x..x....x..xx' },
    ],
    bass: '1.5.1.5.1.5.1.5.',
    chords: 'x.x.x.x.x.x.x.x.',
    chordDur: 1,
    melody: 'x.x.x.xxx.x.x.x.',
    lead: 'accordion',
  },
  vallenato: {
    name: 'Vallenato',
    bpm: 112,
    steps: 16,
    scale: MAJOR,
    root: 57,
    progression: [0, 3, 4, 0],
    drums: [
      { sound: 'tom', pattern: 'x..x..x.x..x..x.' },
      { sound: 'guiro', pattern: 'x.xxx.xxx.xxx.xx' },
    ],
    bass: '1...5...1...5...',
    melody: 'x.xx.x.xx.xx.x.x',
    lead: 'accordion',
  },
}

export interface CountryInfo {
  id: CountryId
  iso: string
  name: string
  songs: Record<Decade, { genre: GenreId; title: string }>
}

export const COUNTRIES: CountryInfo[] = [
  {
    id: 'MX',
    iso: '484',
    name: 'México',
    songs: {
      '70s': { genre: 'bolero', title: 'Luna de Tlaquepaque' },
      '80s': { genre: 'ranchera', title: 'Tequila al Amanecer' },
      '90s': { genre: 'cumbia', title: 'Corazón Grupero' },
      '00s': { genre: 'pop', title: 'Chilanga Banda Ancha' },
    },
  },
  {
    id: 'CU',
    iso: '192',
    name: 'Cuba',
    songs: {
      '70s': { genre: 'son', title: 'Son del Malecón' },
      '80s': { genre: 'bolero', title: 'Guajira Nocturna' },
      '90s': { genre: 'salsa', title: 'Timba en el Vedado' },
      '00s': { genre: 'reggaeton', title: 'Cubatón Habanero' },
    },
  },
  {
    id: 'PR',
    iso: '630',
    name: 'Puerto Rico',
    songs: {
      '70s': { genre: 'salsa', title: 'Bomba en Santurce' },
      '80s': { genre: 'merengue', title: 'Noches de Loíza' },
      '90s': { genre: 'reggaeton', title: 'Underground Boricua 94' },
      '00s': { genre: 'reggaeton', title: 'Dembow de Medianoche' },
    },
  },
  {
    id: 'CO',
    iso: '170',
    name: 'Colombia',
    songs: {
      '70s': { genre: 'cumbia', title: 'Cumbia del Magdalena' },
      '80s': { genre: 'vallenato', title: 'Acordeón de Valledupar' },
      '90s': { genre: 'salsa', title: 'Salsa en la Calle 80' },
      '00s': { genre: 'reggaeton', title: 'Perreo Paisa' },
    },
  },
  {
    id: 'VE',
    iso: '862',
    name: 'Venezuela',
    songs: {
      '70s': { genre: 'joropo', title: 'Llanero de Apure' },
      '80s': { genre: 'salsa', title: 'Caracas Brava' },
      '90s': { genre: 'merengue', title: 'Merengue Caraqueño' },
      '00s': { genre: 'pop', title: 'Sifrino Rock' },
    },
  },
  {
    id: 'EC',
    iso: '218',
    name: 'Ecuador',
    songs: {
      '70s': { genre: 'bolero', title: 'Pasillo de la Niebla' },
      '80s': { genre: 'cumbia', title: 'Cumbia Costeña' },
      '90s': { genre: 'salsa', title: 'Salsa Guayaca' },
      '00s': { genre: 'reggaeton', title: 'Mitad del Mundo Flow' },
    },
  },
  {
    id: 'PE',
    iso: '604',
    name: 'Perú',
    songs: {
      '70s': { genre: 'huayno', title: 'Huayno del Cóndor' },
      '80s': { genre: 'cumbia', title: 'Chicha del Mercado' },
      '90s': { genre: 'cumbia', title: 'Cumbia Amazónica' },
      '00s': { genre: 'rock', title: 'Lima Gris' },
    },
  },
  {
    id: 'BR',
    iso: '076',
    name: 'Brasil',
    songs: {
      '70s': { genre: 'bossa', title: 'Tarde em Copacabana' },
      '80s': { genre: 'samba', title: 'Batucada do Morro' },
      '90s': { genre: 'samba', title: 'Axé Solar' },
      '00s': { genre: 'bossa', title: 'Bossa Digital' },
    },
  },
  {
    id: 'BO',
    iso: '068',
    name: 'Bolivia',
    songs: {
      '70s': { genre: 'huayno', title: 'Sikuris del Altiplano' },
      '80s': { genre: 'huayno', title: 'Caporal Dorado' },
      '90s': { genre: 'cumbia', title: 'Cumbia Cochala' },
      '00s': { genre: 'pop', title: 'Altura 3600' },
    },
  },
  {
    id: 'PY',
    iso: '600',
    name: 'Paraguay',
    songs: {
      '70s': { genre: 'guarania', title: 'Guarania del Atardecer' },
      '80s': { genre: 'polka', title: 'Polca de Asunción' },
      '90s': { genre: 'cumbia', title: 'Cumbia Guaraní' },
      '00s': { genre: 'rock', title: 'Asunción Eléctrica' },
    },
  },
  {
    id: 'CL',
    iso: '152',
    name: 'Chile',
    songs: {
      '70s': { genre: 'cueca', title: 'Cueca del Puerto' },
      '80s': { genre: 'rock', title: 'Valparaíso en Sintetizador' },
      '90s': { genre: 'cumbia', title: 'Cumbia Sound Sureña' },
      '00s': { genre: 'pop', title: 'Santiago Pixelado' },
    },
  },
  {
    id: 'AR',
    iso: '032',
    name: 'Argentina',
    songs: {
      '70s': { genre: 'rock', title: 'Avenida Sin Retorno' },
      '80s': { genre: 'rock', title: 'Bailando en el Subte' },
      '90s': { genre: 'cumbia', title: 'Cumbia del Conurbano' },
      '00s': { genre: 'cumbia', title: 'Pibe Cumbiero 2000' },
    },
  },
  {
    id: 'UY',
    iso: '858',
    name: 'Uruguay',
    songs: {
      '70s': { genre: 'candombe', title: 'Tamboriles del Sur' },
      '80s': { genre: 'rock', title: 'Montevideo Bajo la Lluvia' },
      '90s': { genre: 'candombe', title: 'Llamadas de Palermo' },
      '00s': { genre: 'cumbia', title: 'Cumbia de la Rambla' },
    },
  },
]

export const COUNTRY_BY_ID = Object.fromEntries(COUNTRIES.map((c) => [c.id, c])) as Record<
  CountryId,
  CountryInfo
>

export function getSongInfo(country: CountryId, decade: Decade) {
  const song = COUNTRY_BY_ID[country].songs[decade]
  const real = getRealTrack(country, decade)
  return { ...song, title: real?.label ?? song.title, genreName: GENRES[song.genre].name }
}

export type PatternEvent =
  | { kind: 'lead' | 'bass' | 'chord' | 'box'; midi: number[]; dur: number }
  | { kind: 'drum'; sound: DrumSound; gain: number }

export interface SongPattern {
  stepDur: number
  length: number
  events: PatternEvent[][]
  lead: LeadType
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function degreeToMidi(scale: number[], root: number, degree: number) {
  const octave = Math.floor(degree / scale.length)
  const index = ((degree % scale.length) + scale.length) % scale.length
  return root + octave * 12 + scale[index]
}

function durationUntilNextHit(pattern: string, index: number, cap: number) {
  let d = 1
  while (d < cap && pattern[(index + d) % pattern.length] === '.') d++
  return d
}

export function buildSongPattern(country: CountryId, decade: Decade): SongPattern {
  const { genre } = COUNTRY_BY_ID[country].songs[decade]
  const spec = GENRES[genre] ?? GENRES.pop
  const rand = mulberry32(hash(`${country}-${decade}`))
  const bars = 4
  const length = spec.steps * bars
  const events: PatternEvent[][] = Array.from({ length }, () => [])
  const bpmByDecade: Record<Decade, number> = { '70s': 0.95, '80s': 1, '90s': 1.03, '00s': 1.07 }
  const stepDur = 60 / (spec.bpm * bpmByDecade[decade]) / 4
  const rootShift = Math.floor(rand() * 5) - 2
  const root = spec.root + rootShift

  const barMelodies: number[][] = []
  let prevDegree = 7 + spec.progression[0]

  for (let bar = 0; bar < bars; bar++) {
    const chordDegree = spec.progression[bar]
    const chordTones = [chordDegree, chordDegree + 2, chordDegree + 4]
    const reuse = bar === 2 ? barMelodies[0] : null
    const melodyDegrees: number[] = []
    let arpIndex = 0

    for (let s = 0; s < spec.steps; s++) {
      const i = bar * spec.steps + s

      for (const drum of spec.drums) {
        if (drum.pattern[s] === 'x') {
          events[i].push({ kind: 'drum', sound: drum.sound, gain: drum.gain ?? 1 })
        }
      }

      const bassChar = spec.bass[s]
      if (bassChar && bassChar !== '.') {
        const offset = bassChar === '3' ? 2 : bassChar === '5' ? 4 : bassChar === '8' ? 7 : 0
        events[i].push({
          kind: 'bass',
          midi: [degreeToMidi(spec.scale, root - 12, chordDegree + offset)],
          dur: durationUntilNextHit(spec.bass, s, 6),
        })
      }

      if (spec.chords && spec.chords[s] === 'x') {
        const tones = spec.seventh ? [...chordTones, chordDegree + 6] : chordTones
        events[i].push({
          kind: 'chord',
          midi: tones.map((d) => degreeToMidi(spec.scale, root, d)),
          dur: spec.chordDur ?? durationUntilNextHit(spec.chords, s, 8),
        })
      }

      if (spec.melody[s] === 'x') {
        let degree: number
        if (reuse) {
          degree = reuse[melodyDegrees.length] ?? prevDegree
        } else if (spec.arpeggio) {
          const arp = [0, 1, 2, 3, 2, 1]
          const pick = arp[arpIndex % arp.length]
          degree = 7 + (pick === 3 ? chordDegree + 7 : chordTones[pick])
          arpIndex++
        } else if (s % (spec.steps / 2) === 0) {
          const candidates = chordTones.flatMap((t) => [t + 7, t + 14]).filter((d) => d >= 5 && d <= 16)
          degree = candidates.reduce((best, d) =>
            Math.abs(d - prevDegree) < Math.abs(best - prevDegree) ? d : best,
          )
        } else {
          const moves = [-2, -1, -1, 0, 1, 1, 2, 3]
          degree = prevDegree + moves[Math.floor(rand() * moves.length)]
          degree = Math.min(16, Math.max(5, degree))
        }
        melodyDegrees.push(degree)
        prevDegree = degree
        events[i].push({
          kind: 'lead',
          midi: [degreeToMidi(spec.scale, root, degree)],
          dur: durationUntilNextHit(spec.melody, s, 4),
        })
      }
    }
    barMelodies.push(melodyDegrees)
  }

  return { stepDur, length, events, lead: spec.lead }
}

const LULLABY_NOTES: (number | null)[] = [
  72, 76, 79, 84, 83, 79, 76, 79, 77, 81, 84, 81, 79, 76, 72, 74, 72, 76, 79, 84, 86, 84, 79, 76,
  77, 76, 74, 71, 72, null, null, null,
]
const LULLABY_BASS = [48, 53, 55, 48, 48, 53, 55, 48]

export function buildLullabyPattern(): SongPattern {
  const length = LULLABY_NOTES.length * 2
  const events: PatternEvent[][] = Array.from({ length }, () => [])
  LULLABY_NOTES.forEach((note, n) => {
    if (note !== null) events[n * 2].push({ kind: 'box', midi: [note], dur: 2 })
  })
  LULLABY_BASS.forEach((note, bar) => {
    events[bar * 8].push({ kind: 'box', midi: [note, note + 7], dur: 8 })
  })
  return { stepDur: 60 / 66 / 4, length, events, lead: 'box' }
}
