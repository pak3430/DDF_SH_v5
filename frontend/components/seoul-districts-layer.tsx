"use client";

import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

interface SeoulDistrictsLayerProps {
  showDistricts: boolean;
  onDistrictClick?: (districtName: string, districtCode: string) => void;
}

export function SeoulDistrictsLayer({
  showDistricts,
  onDistrictClick,
}: SeoulDistrictsLayerProps) {
  const map = useMap();
  const geoJsonLayerRef = useRef<L.GeoJSON | null>(null);

  useEffect(() => {
    if (!map) return;

    const loadDistricts = async () => {
      try {
        // 기존 레이어 제거
        if (geoJsonLayerRef.current) {
          map.removeLayer(geoJsonLayerRef.current);
          geoJsonLayerRef.current = null;
        }

        if (!showDistricts) {
          return;
        }

        // GeoJSON 데이터 로드
        const response = await fetch(
          "/data/seoul_municipalities_geo_simple.json"
        );
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const geoJsonData = await response.json();

        // GeoJSON 레이어 생성
        geoJsonLayerRef.current = L.geoJSON(geoJsonData, {
          style: (feature) => {
            return {
              fillColor: getDistrictColor(feature?.properties?.name || ""),
              weight: 2,
              opacity: 0.8,
              color: "#1e40af",
              dashArray: "3",
              fillOpacity: 0.1,
            };
          },
          onEachFeature: (feature, layer) => {
            const districtName = feature.properties?.name || "알 수 없음";
            const districtCode = feature.properties?.code || "";

            // 구 이름 라벨 추가
            const bounds = (layer as any).getBounds();
            const center = bounds.getCenter();

            const label = L.divIcon({
              className: "district-label",
              html: `<div style="
                background: rgba(255, 255, 255, 0.9);
                padding: 2px 6px;
                border-radius: 4px;
                font-size: 11px;
                font-weight: bold;
                color: #1f2937;
                text-align: center;
                border: 0.5px solid #e5e7eb;
                box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                white-space: nowrap;
              ">${districtName}</div>`,
              iconSize: [60, 20],
              iconAnchor: [30, 10],
            });

            const labelMarker = L.marker(center, { icon: label });

            // 마우스 이벤트 추가
            layer.on({
              mouseover: (e) => {
                const layer = e.target;
                layer.setStyle({
                  weight: 3,
                  color: "#1e40af",
                  dashArray: "",
                  fillOpacity: 0.2,
                });
                layer.bringToFront();

                // 라벨을 맨 앞으로 (마커는 bringToFront 메서드가 없으므로 주석 처리)
                // labelMarker.bringToFront();
              },
              mouseout: (e) => {
                geoJsonLayerRef.current?.resetStyle(e.target);
              },
              click: (e) => {
                // 부드러운 애니메이션과 함께 해당 구역으로 확대
                map.fitBounds(e.target.getBounds(), {
                  padding: [20, 20], // 여백 추가로 구역이 화면 가장자리에 닿지 않도록
                  maxZoom: 12, // 최대 확대 레벨 제한 (너무 가까이 확대되지 않도록)
                  animate: true, // 부드러운 애니메이션 활성화
                  duration: 1.2, // 1.2초 애니메이션 시간
                });
                onDistrictClick?.(districtName, districtCode);
              },
            });

            // 툴팁 바인딩
            layer.bindTooltip(
              `
              <div style="text-align: center; font-size: 12px;">
                <strong>${districtName}</strong><br/>
                <small>구역코드: ${districtCode}</small><br/>
                <small style="color: #6b7280;">클릭하여 확대</small>
              </div>
            `,
              {
                permanent: false,
                direction: "center",
                className: "district-tooltip",
              }
            );

            // 라벨을 지도에 추가
            if (geoJsonLayerRef.current) {
              labelMarker.addTo(map);
            }
          },
        });

        // 지도에 추가
        geoJsonLayerRef.current.addTo(map);

        console.log(
          `✅ 자치구 경계 로드 완료: ${geoJsonData.features?.length || 0}개 구`
        );
      } catch (error) {
        console.error("자치구 경계 로드 실패:", error);
      }
    };

    loadDistricts();
  }, [map, showDistricts, onDistrictClick]);

  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return () => {
      if (geoJsonLayerRef.current && map) {
        map.removeLayer(geoJsonLayerRef.current);
      }
    };
  }, [map]);

  return null; // 렌더링할 JSX 없음
}

// 자치구별 색상 배정 함수
function getDistrictColor(districtName: string): string {
  const colors: { [key: string]: string } = {
    강남구: "#ef4444", // 빨강
    강동구: "#f97316", // 주황
    강북구: "#eab308", // 노랑
    강서구: "#22c55e", // 초록
    관악구: "#06b6d4", // 청록
    광진구: "#3b82f6", // 파랑
    구로구: "#8b5cf6", // 보라
    금천구: "#ec4899", // 핑크
    노원구: "#f59e0b", // 황금
    도봉구: "#10b981", // 에메랄드
    동대문구: "#6366f1", // 인디고
    동작구: "#f43f5e", // 로즈
    마포구: "#84cc16", // 라임
    서대문구: "#06b6d4", // 시안
    서초구: "#8b5cf6", // 바이올렛
    성동구: "#f97316", // 오렌지
    성북구: "#eab308", // 앰버
    송파구: "#22c55e", // 그린
    양천구: "#3b82f6", // 스카이
    영등포구: "#ec4899", // 푸시아
    용산구: "#f59e0b", // 오렌지
    은평구: "#10b981", // 티일
    종로구: "#6366f1", // 슬레이트
    중구: "#f43f5e", // 레드
    중랑구: "#84cc16", // 그린
  };

  return colors[districtName] || "#6b7280";
}
