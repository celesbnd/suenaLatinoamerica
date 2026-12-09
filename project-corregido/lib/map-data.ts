import { geoMercator, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon } from 'geojson'
import type { GeometryCollection, Topology } from 'topojson-specification'
import world from 'world-atlas/countries-50m.json'
import { COUNTRIES, type CountryId } from './music'

export interface MapCountry {
  key: string
  id: CountryId | null
  name: string
  d: string
  cx: number
  cy: number
}

export interface MapData {
  width: number
  height: number
  countries: MapCountry[]
}

const CONTEXT_COUNTRIES = [
  '320', '340', '222', '558', '188', '591', '214', '332', '328', '740', '084', '044', '388', '250',
]

const WIDTH = 600
const HEIGHT = 760

export function getMapData(): MapData {
  const topology = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
  const collection = feature(topology, topology.objects.countries) as unknown as FeatureCollection<
    Geometry,
    { name: string }
  >

  const projection = geoMercator().fitExtent(
    [
      [12, 12],
      [WIDTH - 12, HEIGHT - 12],
    ],
    {
      type: 'MultiPoint',
      coordinates: [
        [-117, 32.7],
        [-34.5, 32.7],
        [-117, -55.8],
        [-34.5, -55.8],
      ],
    },
  )
  const path = geoPath(projection).digits(1)
  const selectable = new Map(COUNTRIES.map((c) => [c.iso, c]))

  const largestPart = (f: Feature<Geometry>): Feature<Polygon | Geometry> => {
    if (f.geometry.type !== 'MultiPolygon') return f
    const polys = (f.geometry as MultiPolygon).coordinates.map(
      (coordinates) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates } }) as Feature<Polygon>,
    )
    return polys.reduce((best, p) => (path.area(p) > path.area(best) ? p : best))
  }

  const result: MapCountry[] = []
  for (const f of collection.features) {
    const iso = String(f.id)
    const info = selectable.get(iso)
    if (!info && !CONTEXT_COUNTRIES.includes(iso)) continue
    const d = path(f)
    if (!d) continue
    const [cx, cy] = path.centroid(largestPart(f))
    result.push({
      key: iso,
      id: info?.id ?? null,
      name: info?.name ?? f.properties.name,
      d,
      cx: Math.round(cx),
      cy: Math.round(cy),
    })
  }
  result.sort((a, b) => Number(a.id !== null) - Number(b.id !== null))

  return { width: WIDTH, height: HEIGHT, countries: result }
}
