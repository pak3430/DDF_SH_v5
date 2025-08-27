// 백엔드 API 응답 타입 정의

export interface BackendHourlyPattern {
  hour: number;
  avg_ride_passengers: number;
  avg_alight_passengers: number;
  avg_total_passengers: number;
}

export interface BackendTrafficData {
  weekday_patterns: BackendHourlyPattern[];
  weekend_patterns?: BackendHourlyPattern[];
}

// 프론트엔드 차트용 타입
export interface ChartHourlyData {
  hour: string;
  boarding: number;
  alighting: number;
}

export interface ChartTrafficData {
  weekday: ChartHourlyData[];
  weekend: ChartHourlyData[];
}

// 지역별 상세 데이터 타입
export interface RegionDetailData {
  peakHourPassengers: number;
  boardingAlighting: {
    totalBoarding: number;
    totalAlighting: number;
    netFlow: number;
  };
  hourlyPattern: ChartTrafficData;
}

// 히트맵용 정류장 데이터 타입
export interface HeatmapStation {
  station_id: string;
  coordinate: {
    lat: number;
    lng: number;
  };
  total_traffic: number;
}

// 히트맵용 구 데이터 타입
export interface HeatmapDistrict {
  district_name: string;
  boundary: string; // 구 경계 좌표 정보
  total_traffic: number;
  stations: HeatmapStation[];
}

// 백엔드 히트맵 API 응답 타입
export interface BackendHeatmapData {
  seoul_boundary: string; // 서울시 전체 경계
  districts: HeatmapDistrict[];
}

// 프론트엔드 히트맵 처리용 타입
export interface ProcessedHeatmapData {
  districts: {
    name: string;
    totalTraffic: number;
    coordinate: { lat: number; lng: number }; // 구 중심 좌표
    boundary?: any; // 구 경계 지오메트리
  }[];
  stations: {
    id: string;
    name: string;
    coordinate: { lat: number; lng: number };
    totalTraffic: number;
    districtName: string;
  }[];
}