"use client"

import { useEffect, useRef } from 'react'
import { useMap } from 'react-leaflet'
import L from 'leaflet'

// Leaflet 기본 마커 아이콘 문제 수정
delete (L.Icon.Default.prototype as unknown as { _getIconUrl: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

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

interface MapClusterLayerProps {
  busStops: BusStop[]
  showClusters: boolean
  showHeatmap: boolean
  onStatsUpdate?: (stats: { clusteredPoints: number; currentZoom: number }) => void
}

export function MapClusterLayer({ 
  busStops, 
  showClusters, 
  showHeatmap,
  onStatsUpdate 
}: MapClusterLayerProps) {
  const map = useMap()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const clusterGroupRef = useRef<any>(null)
  const markersRef = useRef<L.LayerGroup | null>(null)
  const heatmapRef = useRef<L.Layer | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !map) return

    const initializeClusterGroup = async () => {
      try {
        // 동적으로 markercluster 플러그인 로드
        const MarkerClusterGroup = (await import('leaflet.markercluster')).default
        
        // 클러스터 그룹 초기화
        if (clusterGroupRef.current) {
          map.removeLayer(clusterGroupRef.current)
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        clusterGroupRef.current = new (MarkerClusterGroup as any)({
          showCoverageOnHover: false,
          maxClusterRadius: (zoom: number) => {
            // 줌 레벨에 따른 클러스터 반경 조정
            if (zoom < 10) return 80
            if (zoom < 13) return 40
            return 20
          },
          spiderfyDistanceMultiplier: 2,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          iconCreateFunction: (cluster: any) => {
            const childCount = cluster.getChildCount()
            let className = 'marker-cluster-'
            
            // 클러스터 크기에 따른 스타일 분류
            if (childCount < 10) {
              className += 'small'
            } else if (childCount < 100) {
              className += 'medium'
            } else {
              className += 'large'
            }

            return new L.DivIcon({
              html: `<div><span>${childCount}</span></div>`,
              className: `marker-cluster ${className}`,
              iconSize: new L.Point(40, 40)
            })
          }
        })

        // 일반 마커 그룹 초기화
        if (markersRef.current) {
          map.removeLayer(markersRef.current)
        }
        markersRef.current = new L.LayerGroup()

        // 버스 정류장 마커 생성
        busStops.forEach((stop) => {
          // 정류장 타입별 마커 색상
          const getMarkerColor = (type: number, isActive: boolean) => {
            if (!isActive) return '#gray'
            switch (type) {
              case 0: return '#3b82f6' // 일반 정류장 - 파랑
              case 101: return '#10b981' // 교차로 - 초록
              case 5:
              case 6: return '#f59e0b' // 터미널/IC - 주황
              default: return '#6b7280' // 기타 - 회색
            }
          }

          const markerIcon = new L.DivIcon({
            html: `<div style="
              background-color: ${getMarkerColor(stop.type, stop.isActive)};
              width: 12px;
              height: 12px;
              border-radius: 50%;
              border: 2px solid white;
              box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            "></div>`,
            className: 'custom-bus-marker',
            iconSize: [12, 12],
            iconAnchor: [6, 6]
          })

          const marker = L.marker([stop.lat, stop.lng], { icon: markerIcon })
          
          // 팝업 내용
          marker.bindPopup(`
            <div style="min-width: 200px;">
              <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">
                ${stop.name}
              </h3>
              <div style="font-size: 12px; color: #666;">
                <div><strong>정류장 번호:</strong> ${stop.stopNumber}</div>
                <div><strong>노드 ID:</strong> ${stop.id}</div>
                <div><strong>타입:</strong> ${getStopTypeName(stop.type)}</div>
                <div><strong>상태:</strong> ${stop.isActive ? '활성' : '비활성'}</div>
                ${stop.description ? `<div><strong>설명:</strong> ${stop.description}</div>` : ''}
              </div>
            </div>
          `)

          if (showClusters && clusterGroupRef.current) {
            clusterGroupRef.current.addLayer(marker)
          } else if (markersRef.current) {
            markersRef.current.addLayer(marker)
          }
        })

        // 레이어 추가
        if (showClusters && clusterGroupRef.current) {
          map.addLayer(clusterGroupRef.current)
        } else if (markersRef.current) {
          map.addLayer(markersRef.current)
        }

        // 줌 이벤트 리스너
        const handleZoomEnd = () => {
          const currentZoom = map.getZoom()
          onStatsUpdate?.({
            clusteredPoints: busStops.length,
            currentZoom
          })
        }

        map.on('zoomend', handleZoomEnd)
        handleZoomEnd() // 초기 상태 업데이트

        return () => {
          map.off('zoomend', handleZoomEnd)
        }

      } catch (error) {
        console.error('클러스터 초기화 오류:', error)
      }
    }

    initializeClusterGroup()
  }, [map, busStops, showClusters, onStatsUpdate])

  // 히트맵은 별도 HeatmapLayer 컴포넌트에서 처리
  // 이 컴포넌트에서는 제거

  return null // 이 컴포넌트는 렌더링할 JSX가 없음
}

// 정류장 타입명 변환 함수
function getStopTypeName(type: number): string {
  switch (type) {
    case 0: return '일반 정류장'
    case 101: return '교차로'
    case 5: return '터미널'
    case 6: return 'IC/JC'
    default: return '기타'
  }
}