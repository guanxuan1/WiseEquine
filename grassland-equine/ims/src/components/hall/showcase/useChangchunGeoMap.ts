import { useEffect, useState } from 'react'
import {
  buildDistrictLayers,
  computeMapBounds,
  setActiveMapBounds,
  type GeoFeatureCollection,
  type MapBounds,
  type ProjectedDistrict,
} from '@/utils/changchunGeoMap'

/** 魏县产业片区 GeoJSON（本地静态，不请求外网地图） */
const LOCAL_GEO_URL = '/data/geo/weixian-districts.json'

let cachedGeo: GeoFeatureCollection | null = null
let loadPromise: Promise<GeoFeatureCollection> | null = null

async function loadChangchunGeo(): Promise<GeoFeatureCollection> {
  if (cachedGeo) return cachedGeo
  if (loadPromise) return loadPromise

  loadPromise = fetch(LOCAL_GEO_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load ${LOCAL_GEO_URL}`)
      return res.json() as Promise<GeoFeatureCollection>
    })
    .then((data) => {
      cachedGeo = data
      return data
    })

  return loadPromise
}

export interface ChangchunGeoMapData {
  bounds: MapBounds
  districts: ProjectedDistrict[]
}

export function useChangchunGeoMap(): ChangchunGeoMapData | null {
  const [data, setData] = useState<ChangchunGeoMapData | null>(null)

  useEffect(() => {
    let cancelled = false
    loadChangchunGeo()
      .then((geo) => {
        if (cancelled) return
        const bounds = computeMapBounds(geo)
        setActiveMapBounds(bounds)
        setData({
          bounds,
          districts: buildDistrictLayers(geo, bounds),
        })
      })
      .catch((err) => console.error('Weixian geo load error:', err))

    return () => {
      cancelled = true
    }
  }, [])

  return data
}
