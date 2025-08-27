"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

// 동적 임포트로 SSR 문제 해결
const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => ({ default: mod.MapContainer })),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => ({ default: mod.TileLayer })),
  { ssr: false }
);
const MapClusterLayer = dynamic(
  () =>
    import("./map-cluster-layer").then((mod) => ({
      default: mod.MapClusterLayer,
    })),
  { ssr: false }
);
const SeoulDistrictsLayer = dynamic(
  () =>
    import("./seoul-districts-layer").then((mod) => ({
      default: mod.SeoulDistrictsLayer,
    })),
  { ssr: false }
);
const CircleOverlayLayer = dynamic(
  () =>
    import("./circle-overlay-layer").then((mod) => ({
      default: mod.CircleOverlayLayer,
    })),
  { ssr: false }
);
const HeatmapLayer = dynamic(
  () =>
    import("./heatmap-layer").then((mod) => ({
      default: mod.HeatmapLayer,
    })),
  { ssr: false }
);

interface StopTypeFilters {
  normal: boolean;      // 일반 정류장 (type: 0)
  intersection: boolean; // 교차로 (type: 101)
  terminal: boolean;    // 터미널/IC (type: 5, 6)
  inactive: boolean;    // 비활성 정류장
}

interface HeatmapPoint {
  coordinate: { lat: number; lng: number };
  totalTraffic: number;
  name?: string;
  id?: string;
}

interface SimpleMapProps {
  className?: string;
  mapStyle?: "minimal" | "standard" | "satellite";
  showClusters?: boolean;
  showHeatmap?: boolean;
  showDistricts?: boolean;
  height?: string;
  enableBounds?: boolean; // 서울시 경계 제한 여부
  loadFullData?: boolean; // 전체 데이터 로드 여부
  stopTypeFilters?: StopTypeFilters; // 정류장 타입 필터
  onDistrictClick?: (districtName: string, districtCode: string) => void; // 자치구 클릭 콜백
  
  // 새로운 히트맵 관련 props
  heatmapData?: HeatmapPoint[]; // 히트맵 데이터
  heatmapMode?: "districts" | "stations"; // 히트맵 모드
  useNewHeatmap?: boolean; // 새로운 히트맵 사용 여부 (기존 원형 오버레이 vs 새 히트맵)
  onHeatmapPointClick?: (point: HeatmapPoint) => void; // 히트맵 포인트 클릭 콜백
}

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

const SimpleMapComponent = React.memo(function SimpleMap({
  className = "",
  mapStyle = "minimal",
  showClusters = true,
  showHeatmap = false,
  showDistricts = true,
  height = "400px",
  enableBounds = true,
  loadFullData = false,
  stopTypeFilters = {
    normal: true,
    intersection: true,
    terminal: true,
    inactive: true
  },
  onDistrictClick,
  heatmapData = [],
  heatmapMode = "districts",
  useNewHeatmap = false,
  onHeatmapPointClick,
}: SimpleMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const [busStops, setBusStops] = useState<BusStop[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 서울시 중심 지도 경계 설정
  const seoulBounds: [[number, number], [number, number]] = [
    [37.413294, 126.734086], // 남서쪽 (최남단, 최서단)
    [37.715133, 127.269311], // 북동쪽 (최북단, 최동단)
  ];

  // 지도 스타일 옵션
  const mapTileUrls = {
    minimal: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    standard: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    satellite:
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  };

  // CSV 데이터 로드
  useEffect(() => {
    const loadMapComponents = async () => {
      try {
        setIsLoading(true);

        // CSV 데이터 로드
        const response = await fetch("/data/seoul_node_info.csv");
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const csvText = await response.text();
        const rows = csvText.split("\n");

        const processedStops: BusStop[] = rows
          .slice(1, loadFullData ? undefined : 1000) // 전체 데이터 또는 1000개 제한
          .filter((row) => row.trim())
          .map((row) => {
            const values = row.split(",");
            const lat = parseFloat(values[6]); // 좌표Y
            const lng = parseFloat(values[5]); // 좌표X

            if (
              isNaN(lat) ||
              isNaN(lng) ||
              lat < 37 ||
              lat > 38 ||
              lng < 126 ||
              lng > 128
            ) {
              return null;
            }

            return {
              id: values[0],
              name: values[3] || values[4] || `정류장 ${values[0]}`,
              lat,
              lng,
              type: parseInt(values[2]) || 0,
              stopNumber: values[10],
              isActive: values[11] === "1",
              description: values[4],
            };
          })
          .filter(Boolean) as BusStop[];

        setBusStops(processedStops);
        console.log(`✅ 지도 데이터 로드 완료: ${processedStops.length}개`);
      } catch (err) {
        console.error("지도 데이터 로드 오류:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadMapComponents();
  }, [loadFullData]);

  const MapComponent = () => {
    if (typeof window === "undefined") return null;

    const mapProps = enableBounds
      ? {
          maxBounds: seoulBounds,
          maxBoundsViscosity: 1.0,
          minZoom: 10,
          maxZoom: 18,
        }
      : {
          maxZoom: 18,
        };

    return (
      <MapContainer
        ref={mapRef}
        center={[37.5665, 126.978]} // 서울 중심
        zoom={11}
        style={{ height: "100%", width: "100%" }}
        zoomControl={true}
        scrollWheelZoom={true}
        {...mapProps}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={mapTileUrls[mapStyle]}
          maxZoom={18}
        />

        {showDistricts && (
          <SeoulDistrictsLayer
            showDistricts={showDistricts}
            onDistrictClick={onDistrictClick}
          />
        )}

        {showHeatmap && !useNewHeatmap && busStops.length > 0 && (
          <CircleOverlayLayer
            busStops={busStops}
            showCircles={showHeatmap}
            radius={100}
            opacity={0.4}
            stopTypeFilters={stopTypeFilters}
          />
        )}

        {showHeatmap && useNewHeatmap && heatmapData.length > 0 && (
          <HeatmapLayer
            data={heatmapData}
            showHeatmap={showHeatmap}
            mode={heatmapMode}
            intensity={1.0}
            radius={25}
            onPointClick={onHeatmapPointClick}
          />
        )}

        {showClusters && busStops.length > 0 && (
          <MapClusterLayer
            busStops={busStops}
            showClusters={showClusters}
            showHeatmap={false} // 히트맵은 별도 레이어에서 처리
            onStatsUpdate={() => {}} // 빈 함수
          />
        )}
      </MapContainer>
    );
  };

  if (isLoading) {
    return (
      <div className={`relative ${className}`} style={{ height }}>
        <div className="flex items-center justify-center h-full bg-gray-100 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">지도 데이터 로딩 중...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} style={{ height }}>
      <MapComponent />
    </div>
  );
});

export { SimpleMapComponent as SimpleMap };
