"use client";

import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

interface BusStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: number;
  stopNumber: string;
  isActive: boolean;
  description?: string;
}

interface StopTypeFilters {
  normal: boolean; // 일반 정류장 (type: 0)
  intersection: boolean; // 교차로 (type: 101)
  terminal: boolean; // 터미널/IC (type: 5, 6)
  inactive: boolean; // 비활성 정류장
}

interface CircleOverlayLayerProps {
  busStops: BusStop[];
  showCircles: boolean;
  radius?: number;
  opacity?: number;
  stopTypeFilters?: StopTypeFilters;
}

export function CircleOverlayLayer({
  busStops,
  showCircles,
  radius = 10,
  opacity = 0.4,
  stopTypeFilters = {
    normal: true,
    intersection: true,
    terminal: true,
    inactive: true,
  },
}: CircleOverlayLayerProps) {
  const map = useMap();
  const circleGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!map) return;

    // 기존 원형 오버레이 제거
    if (circleGroupRef.current) {
      map.removeLayer(circleGroupRef.current);
      circleGroupRef.current = null;
    }

    if (!showCircles || busStops.length === 0) {
      return;
    }

    // 새로운 원형 오버레이 그룹 생성
    circleGroupRef.current = new L.LayerGroup();

    // 정류장 타입별 필터링 함수
    const shouldShowStop = (stop: BusStop) => {
      // 비활성 정류장 필터링
      if (!stop.isActive && !stopTypeFilters.inactive) {
        return false;
      }

      // 활성 정류장인 경우 타입별 필터링
      if (stop.isActive) {
        switch (stop.type) {
          case 0: // 일반 정류장
            return stopTypeFilters.normal;
          case 101: // 교차로
            return stopTypeFilters.intersection;
          case 5: // 터미널
          case 6: // IC/JC
            return stopTypeFilters.terminal;
          default:
            return stopTypeFilters.normal; // 기타는 일반 정류장으로 처리
        }
      }

      return true;
    };

    // 각 버스 정류장에 대해 원형 표시 생성
    busStops.forEach((stop) => {
      if (!shouldShowStop(stop)) return; // 필터링된 정류장은 제외

      // 정류장 타입에 따른 색상 결정
      const getCircleColor = (type: number) => {
        switch (type) {
          case 0:
            return "#3b82f6"; // 일반 정류장 - 파랑
          case 101:
            return "#10b981"; // 교차로 - 초록
          case 5:
          case 6:
            return "#f59e0b"; // 터미널/IC - 주황
          default:
            return "#6b7280"; // 기타 - 회색
        }
      };

      // L.Circle로 간단한 원형 마커 생성
      const circle = L.circle([stop.lat, stop.lng], {
        color: getCircleColor(stop.type),
        fillColor: getCircleColor(stop.type),
        fillOpacity: opacity,
        radius: radius,
        weight: 2,
      });

      // 팝업 추가
      circle.bindPopup(`
        <div style="min-width: 200px;">
          <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">
            ${stop.name}
          </h3>
          <div style="font-size: 12px; color: #666;">
            <div><strong>정류장 번호:</strong> ${stop.stopNumber}</div>
            <div><strong>노드 ID:</strong> ${stop.id}</div>
            <div><strong>타입:</strong> ${getStopTypeName(stop.type)}</div>
            ${
              stop.description
                ? `<div><strong>설명:</strong> ${stop.description}</div>`
                : ""
            }
          </div>
        </div>
      `);

      if (circleGroupRef.current) {
        circleGroupRef.current.addLayer(circle);
      }
    });

    // 지도에 원형 오버레이 그룹 추가
    if (circleGroupRef.current) {
      map.addLayer(circleGroupRef.current);
    }

    const filteredStops = busStops.filter(shouldShowStop);
    console.log(
      `✅ 원형 오버레이 생성 완료: ${filteredStops.length}개 (전체 ${busStops.length}개 중)`
    );
  }, [map, busStops, showCircles, radius, opacity, stopTypeFilters]);

  return null; // 렌더링할 JSX 없음
}

// 정류장 타입명 변환 함수
function getStopTypeName(type: number): string {
  switch (type) {
    case 0:
      return "일반 정류장";
    case 101:
      return "교차로";
    case 5:
      return "터미널";
    case 6:
      return "IC/JC";
    default:
      return "기타";
  }
}
