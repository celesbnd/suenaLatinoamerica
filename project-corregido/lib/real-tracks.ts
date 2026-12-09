import type { CountryId, Decade } from './music'

interface RealTrack {
  term: string
  label: string
}

const t = (term: string, label: string): RealTrack => ({ term, label })

export const REAL_TRACKS: Record<CountryId, Record<Decade, RealTrack>> = {
  AR: {
    '70s': t('Rasguna las piedras Sui Generis', 'Rasguña las piedras · Sui Generis'),
    '80s': t('Persiana americana Soda Stereo', 'Persiana americana · Soda Stereo'),
    '90s': t('Matador Fabulosos Cadillacs', 'Matador · Los Fabulosos Cadillacs'),
    '00s': t('La argentinidad al palo Bersuit', 'La argentinidad al palo · Bersuit'),
  },
  BR: {
    '70s': t('Aguas de Marco Elis Regina', 'Águas de Março · Elis Regina'),
    '80s': t('Pais Tropical Jorge Ben', 'País Tropical · Jorge Ben'),
    '90s': t('Mas Que Nada Sergio Mendes', 'Mas Que Nada · Sergio Mendes'),
    '00s': t('Anna Julia Los Hermanos', 'Anna Júlia · Los Hermanos'),
  },
  BO: {
    '70s': t('Llorando se fue Los Kjarkas', 'Llorando se fue · Los Kjarkas'),
    '80s': t('Imillitay Los Kjarkas', 'Imillitay · Los Kjarkas'),
    '90s': t('La bomba Azul Azul', 'La bomba · Azul Azul'),
    '00s': t('Mentirosita Grupo Veneno', 'Mentirosita · Grupo Veneno'),
  },
  EC: {
    '70s': t('Nuestro juramento Julio Jaramillo', 'Nuestro juramento · Julio Jaramillo'),
    '80s': t('A mi lindo Ecuador Pueblo Nuevo', 'A mi lindo Ecuador · Pueblo Nuevo'),
    '90s': t('El aguacate Julio Jaramillo', 'El aguacate · Julio Jaramillo'),
    '00s': t('Vuelve a mi Mirella Cesa', 'Vuelve a mí · Mirella Cesa'),
  },
  PY: {
    '70s': t('Recuerdos de Ypacarai Luis Alberto del Parana', 'Recuerdos de Ypacaraí · Luis Alberto del Paraná'),
    '80s': t('Pajaro campana Felix Perez Cardozo', 'Pájaro campana · Félix Pérez Cardozo'),
    '90s': t('13 Tuyuti Quemil Yambay', '13 Tuyutí · Quemil Yambay'),
    '00s': t('Soy de mi tierra Tierra Adentro', 'Soy de mi tierra · Tierra Adentro'),
  },
  CL: {
    '70s': t('Gracias a la vida Violeta Parra', 'Gracias a la vida · Violeta Parra'),
    '80s': t('El baile de los que sobran Los Prisioneros', 'El baile de los que sobran · Los Prisioneros'),
    '90s': t('Menta y limon Roque Narvaja', 'Menta y limón · Roque Narvaja'),
    '00s': t('Bailando solo Los Bunkers', 'Bailando solo · Los Bunkers'),
  },
  CO: {
    '70s': t('La pollera colora', 'La pollera colorá'),
    '80s': t('Rebelion Joe Arroyo', 'Rebelión · Joe Arroyo'),
    '90s': t('Estoy aqui Shakira', 'Estoy aquí · Shakira'),
    '00s': t('La camisa negra Juanes', 'La camisa negra · Juanes'),
  },
  CU: {
    '70s': t('Chan Chan Buena Vista Social Club', 'Chan Chan · Buena Vista Social Club'),
    '80s': t('Yolanda Pablo Milanes', 'Yolanda · Pablo Milanés'),
    '90s': t('La vida es un carnaval Celia Cruz', 'La vida es un carnaval · Celia Cruz'),
    '00s': t('Lagrimas negras Bebo Cigala', 'Lágrimas negras · Bebo & Cigala'),
  },
  MX: {
    '70s': t('El triste Jose Jose', 'El triste · José José'),
    '80s': t('La incondicional Luis Miguel', 'La incondicional · Luis Miguel'),
    '90s': t('Como la flor Selena', 'Como la flor · Selena'),
    '00s': t('Eres Cafe Tacvba', 'Eres · Café Tacvba'),
  },
  PE: {
    '70s': t('Cuando llora mi guitarra Oscar Aviles', 'Cuando llora mi guitarra · Óscar Avilés'),
    '80s': t('Contigo Peru Arturo Zambo Cavero', 'Contigo Perú · Zambo Cavero'),
    '90s': t('Triciclo Peru Los Mojarras', 'Triciclo Perú · Los Mojarras'),
    '00s': t('Cuando pienses en volver Pedro Suarez Vertiz', 'Cuando pienses en volver · Pedro Suárez-Vértiz'),
  },
  PR: {
    '70s': t('Periodico de ayer Hector Lavoe', 'Periódico de ayer · Héctor Lavoe'),
    '80s': t('Devorame otra vez Lalo Rodriguez', 'Devórame otra vez · Lalo Rodríguez'),
    '90s': t('Livin la Vida Loca Ricky Martin', "Livin' la Vida Loca · Ricky Martin"),
    '00s': t('Gasolina Daddy Yankee', 'Gasolina · Daddy Yankee'),
  },
  UY: {
    '70s': t('A redoblar Rumbo', 'A redoblar · Rumbo'),
    '80s': t('Principe azul Eduardo Mateo', 'Príncipe azul · Eduardo Mateo'),
    '90s': t('Adios juventud Jaime Roos', 'Adiós juventud · Jaime Roos'),
    '00s': t('Al vacio No Te Va Gustar', 'Al vacío · No Te Va Gustar'),
  },
  VE: {
    '70s': t('Caballo viejo Simon Diaz', 'Caballo viejo · Simón Díaz'),
    '80s': t('Lloraras Oscar D Leon', "Llorarás · Oscar D'León"),
    '90s': t('Me va a extranar Ricardo Montaner', 'Me va a extrañar · Ricardo Montaner'),
    '00s': t('Me rehuso Danny Ocean', 'Me rehúso · Danny Ocean'),
  },
}

export const LULLABY_TERM = 'elevator music bossa nova'

export function getRealTrack(country: CountryId, decade: Decade): RealTrack | null {
  return REAL_TRACKS[country]?.[decade] ?? null
}

const previewCache = new Map<string, Promise<string | null>>()
const SEARCH_TIMEOUT_MS = 5000

/**
 * Busca el previewUrl en iTunes. Nunca rechaza ni se cuelga: ante timeout, error de red,
 * CORS, respuesta vacía o JSON inválido devuelve null (y el motor usa el sintetizador).
 */
export function fetchPreviewUrl(term: string): Promise<string | null> {
  const cached = previewCache.get(term)
  if (cached) return cached
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term).replace(/%20/g, '+')}&entity=song&limit=1`

  const request = (async () => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), SEARCH_TIMEOUT_MS)
    try {
      const res = await fetch(url, { signal: controller.signal })
      if (!res.ok) return null
      const data = (await res.json()) as { results?: { previewUrl?: unknown }[] } | null
      const preview = data?.results?.[0]?.previewUrl
      return typeof preview === 'string' && /^https?:\/\//.test(preview) ? preview : null
    } catch {
      return null
    } finally {
      clearTimeout(timer)
    }
  })().then((preview) => {
    if (!preview) previewCache.delete(term)
    return preview
  })

  previewCache.set(term, request)
  return request
}
