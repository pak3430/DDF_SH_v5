"use client";

import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";

interface HeatmapPoint {
  coordinate: { lat: number; lng: number };
  totalTraffic: number;
  name?: string;
  id?: string;
}

interface HeatmapLayerProps {
  data: HeatmapPoint[];
  showHeatmap: boolean;
  mode: "districts" | "stations"; // 구별 히트맵 or 정류장별 히트맵
  intensity?: number;
  radius?: number;
  blur?: number;
  maxZoom?: number;
  onPointClick?: (point: HeatmapPoint) => void;
}

// Leaflet.heat 타입 확장
declare module "leaflet" {
  namespace L {
    function heatLayer(
      latlngs: Array<[number, number, number?]>,
      options?: {
        minOpacity?: number;
        maxZoom?: number;
        max?: number;
        radius?: number;
        blur?: number;
        gradient?: { [key: number]: string };
      }
    ): Layer;
  }
}

export function HeatmapLayer({
  data,
  showHeatmap,
  mode,
  intensity = 1.0,
  radius = 25,
  blur = 15,
  maxZoom = 18,
  onPointClick,
}: HeatmapLayerProps) {
  const map = useMap();
  const heatmapRef = useRef<L.Layer | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!map) return;

    // 기존 레이어 제거
    if (heatmapRef.current) {
      map.removeLayer(heatmapRef.current);
      heatmapRef.current = null;
    }
    if (markersRef.current) {
      map.removeLayer(markersRef.current);
      markersRef.current = null;
    }

    if (!showHeatmap || data.length === 0) {
      return;
    }

    // 교통량 정규화 (최대값 기준으로 0-1 범위로 변환)
    const maxTraffic = Math.max(...data.map((point) => point.totalTraffic));
    const minTraffic = Math.min(...data.map((point) => point.totalTraffic));
    const trafficRange = maxTraffic - minTraffic;

    // 히트맵 데이터 포인트 생성 [lat, lng, intensity]
    const heatPoints: [number, number, number][] = data.map((point) => {
      // 교통량을 0-1 범위로 정규화 후 intensity 적용
      const normalizedIntensity =
        trafficRange > 0
          ? ((point.totalTraffic - minTraffic) / trafficRange) * intensity
          : intensity;

      return [
        point.coordinate.lat,
        point.coordinate.lng,
        Math.max(0.1, normalizedIntensity), // 최소값 0.1로 보장
      ];
    });

    // 히트맵 레이어 생성
    heatmapRef.current = L.heatLayer(heatPoints, {
      radius: mode === "districts" ? radius * 2 : radius, // 구별 히트맵은 더 큰 반지름
      blur: mode === "districts" ? 20 : blur,
      maxZoom: maxZoom,
      max: intensity,
      minOpacity: 0.5,
      gradient: {
        0.0: "#ffffd9", // 밝은 노랑
        0.1: "#edf8b1", // 연두빛 노랑
        0.2: "#c7e9b4", // 연한 초록
        0.4: "#7fcdbb", // 청록
        0.6: "#41b6c4", // 시안블루
        0.8: "#1d91c0", // 진한 파랑
        0.9: "#225ea8", // 딥블루
        1.0: "#0c2c84", // 남색 (가장 진한 값)
      },
    });

    // 히트맵 레이어를 지도에 추가
    map.addLayer(heatmapRef.current);

    // 클릭 이벤트를 위한 투명한 마커들 추가 (선택사항)
    if (onPointClick) {
      markersRef.current = new L.LayerGroup();

      data.forEach((point) => {
        const marker = L.circleMarker(
          [point.coordinate.lat, point.coordinate.lng],
          {
            radius: mode === "districts" ? 20 : 10,
            fillOpacity: 0, // 투명하게 만들어 히트맵만 보이도록
            opacity: 0,
            interactive: true,
          }
        );

        // 클릭 이벤트
        marker.on("click", () => {
          onPointClick(point);
        });

        // 호버 시 팝업 표시
        const popupContent =
          mode === "districts"
            ? `<div style="min-width: 150px;">
               <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">
                 ${point.name || point.id}
               </h3>
               <div style="font-size: 12px; color: #666;">
                 <div><strong>총 교통량:</strong> ${point.totalTraffic.toLocaleString()}명</div>
               </div>
             </div>`
            : `<div style="min-width: 150px;">
               <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">
                 ${point.name || `정류장 ${point.id}`}
               </h3>
               <div style="font-size: 12px; color: #666;">
                 <div><strong>교통량:</strong> ${point.totalTraffic.toLocaleString()}명</div>
               </div>
             </div>`;

        marker.bindPopup(popupContent);

        if (markersRef.current) {
          markersRef.current.addLayer(marker);
        }
      });

      map.addLayer(markersRef.current);
    }

    const modeText = mode === "districts" ? "구별" : "정류장별";
    console.log(`✅ ${modeText} 히트맵 생성 완료: ${data.length}개 포인트`);
  }, [
    map,
    data,
    showHeatmap,
    mode,
    intensity,
    radius,
    blur,
    maxZoom,
    onPointClick,
  ]);

  return null; // 렌더링할 JSX 없음
}
