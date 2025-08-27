"use client"

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { MapPin, Layers, BarChart3, RefreshCw } from "lucide-react"

// 동적 임포트로 SSR 문제 해결
const MapContainer = dynamic(() => 
  import('react-leaflet').then(mod => ({ default: mod.MapContainer })), 
  { ssr: false }
)
const TileLayer = dynamic(() => 
  import('react-leaflet').then(mod => ({ default: mod.TileLayer })), 
  { ssr: false }
)
const MapClusterLayer = dynamic(() => 
  import('./map-cluster-layer').then(mod => ({ default: mod.MapClusterLayer })), 
  { ssr: false }
)
const SeoulDistrictsLayer = dynamic(() => 
  import('./seoul-districts-layer').then(mod => ({ default: mod.SeoulDistrictsLayer })), 
  { ssr: false }
)
const HeatmapLayer = dynamic(() => 
  import('./heatmap-layer').then(mod => ({ default: mod.HeatmapLayer })), 
  { ssr: false }
)

interface MapDisplayProps {
  className?: string
}

interface BusStop {
  id: string
  name: string
  lat: number
  lng: number
  type: number
  stopNumber: string
  isActive: boolean
  description?: string
}

interface MapStats {
  totalStops: number
  activeStops: number
  clusteredPoints: number
  currentZoom: number
}

export function SeoulTransportMap({ className = "" }: MapDisplayProps) {
  const mapRef = useRef<L.Map | null>(null)
  const [busStops, setBusStops] = useState<BusStop[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mapStats, setMapStats] = useState<MapStats>({
    totalStops: 0,
    activeStops: 0,
    clusteredPoints: 0,
    currentZoom: 11
  })
  
  // 지도 설정 상태
  const [mapSettings, setMapSettings] = useState({
    showClusters: true,
    showHeatmap: false,
    showDistricts: true, // 자치구 경계 표시
    mapStyle: 'minimal', // 미니멀을 기본으로 설정
    zoomLevel: 11,
    autoUpdate: true
  })

  // 동적으로 Leaflet과 마커 클러스터링 로드
  useEffect(() => {
    const loadMapComponents = async () => {
      try {
        setIsLoading(true)
        
        // CSV 데이터 로드
        const response = await fetch('/data/seoul_node_info.csv')
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const csvText = await response.text()
        const rows = csvText.split('\n')
        // const headers = rows[0].split(',') // 현재 미사용
        
        const processedStops: BusStop[] = rows
          .slice(1) // 전체 데이터 로드
          .filter(row => row.trim())
          .map(row => {
            const values = row.split(',')
            const lat = parseFloat(values[6]) // 좌표Y
            const lng = parseFloat(values[5]) // 좌표X
            
            if (isNaN(lat) || isNaN(lng) || lat < 37 || lat > 38 || lng < 126 || lng > 128) {
              return null
            }
            
            return {
              id: values[0],
              name: values[3] || values[4] || `정류장 ${values[0]}`,
              lat,
              lng,
              type: parseInt(values[2]) || 0,
              stopNumber: values[10],
              isActive: values[11] === '1',
              description: values[4]
            }
          })
          .filter(Boolean) as BusStop[]

        setBusStops(processedStops)
        setMapStats({
          totalStops: processedStops.length,
          activeStops: processedStops.filter(s => s.isActive).length,
          clusteredPoints: processedStops.length,
          currentZoom: 11
        })
        
        console.log(`✅ 지도 데이터 로드 완료: ${processedStops.length}개`)
        
      } catch (err) {
        console.error('지도 데이터 로드 오류:', err)
        setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    loadMapComponents()
  }, [])

  // 서울시 중심 지도 경계 설정
  const seoulBounds: [[number, number], [number, number]] = [
    [37.413294, 126.734086], // 남서쪽 (최남단, 최서단)
    [37.715133, 127.269311]  // 북동쪽 (최북단, 최동단)
  ]

  // 지도 스타일 옵션 (한글 지원 타일)
  const mapTileUrls = {
    minimal: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    standard: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
  }

  const MapComponent = () => {
    if (typeof window === 'undefined') return null
    
    return (
      <MapContainer
        ref={mapRef}
        center={[37.5665, 126.9780]} // 서울 중심
        zoom={mapSettings.zoomLevel}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
        scrollWheelZoom={true}
        maxBounds={seoulBounds}
        maxBoundsViscosity={1.0}
        minZoom={10}
        maxZoom={18}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={mapTileUrls[mapSettings.mapStyle as keyof typeof mapTileUrls]}
          maxZoom={18}
        />
        
        <SeoulDistrictsLayer
          showDistricts={mapSettings.showDistricts}
          onDistrictClick={(districtName, districtCode) => {
            console.log(`클릭된 자치구: ${districtName} (${districtCode})`)
            // TODO: 클릭한 자치구의 상세 정보 표시
          }}
        />

        <HeatmapLayer
          busStops={busStops}
          showHeatmap={mapSettings.showHeatmap}
          intensity={0.8}
          radius={30}
          blur={20}
        />

        <MapClusterLayer
          busStops={busStops}
          showClusters={mapSettings.showClusters}
          showHeatmap={false} // 히트맵은 별도 레이어에서 처리
          onStatsUpdate={(stats) => {
            setMapStats(prev => ({
              ...prev,
              clusteredPoints: stats.clusteredPoints,
              currentZoom: stats.currentZoom
            }))
          }}
        />
      </MapContainer>
    )
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-red-600">지도 로드 오류</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500">{error}</p>
          <Button 
            onClick={() => window.location.reload()} 
            className="mt-4"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            다시 시도
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={`${className}`}>
      {/* 지도만 */}
      <Card>
        <CardContent className="p-0">
          <div style={{ height: '100vh', position: 'relative' }}>
            {isLoading ? (
              <div className="flex items-center justify-center h-full bg-gray-100">
                <div className="text-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
                  <p className="text-gray-600">지도 데이터 로딩 중...</p>
                </div>
              </div>
            ) : (
              <MapComponent />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}