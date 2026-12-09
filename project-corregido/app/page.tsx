import { SuenaApp } from '@/components/suena/suena-app'
import { getMapData } from '@/lib/map-data'

export default function Page() {
  const mapData = getMapData()
  return <SuenaApp mapData={mapData} />
}
