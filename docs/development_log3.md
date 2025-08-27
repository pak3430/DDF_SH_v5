# DDF Transport Dashboard - Development Log #3

> **작업 일시**: 2025-08-27  
> **작업 주제**: 백엔드 히트맵 API 데이터 구조 통합 및 지도 컴포넌트 개선

## 개요

백엔드 담당자(이경수)님으로부터 제공받은 새로운 히트맵 데이터 구조를 프론트엔드에 통합하여, 구별/정류장별 동적 히트맵 시스템을 구현했습니다.

## 백엔드 데이터 구조

### 제공받은 API 구조
```json
{
  "seoul_boundary": "서울시 전체 경계",
  "districts": [
    {
      "district_name": "강남구",
      "boundary": "강남구 경계 좌표",
      "total_traffic": 485200,
      "stations": [
        {
          "station_id": "100000001",
          "coordinate": {"lat": 37.4979, "lng": 127.0276},
          "total_traffic": 15420
        }
      ]
    }
  ]
}
```

### 히트맵 표시 방식
- **서울시 전체 조회**: 지역구별 총교통량 기준 히트맵
- **특정 구 선택**: 해당 구 내 정류장별 교통량 기준 히트맵

## 구현 내용

### 1. 타입 정의 추가 (`lib/api-types.ts`)

```typescript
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
  boundary: string;
  total_traffic: number;
  stations: HeatmapStation[];
}

// 백엔드 히트맵 API 응답 타입
export interface BackendHeatmapData {
  seoul_boundary: string;
  districts: HeatmapDistrict[];
}

// 프론트엔드 히트맵 처리용 타입
export interface ProcessedHeatmapData {
  districts: {
    name: string;
    totalTraffic: number;
    coordinate: { lat: number; lng: number };
    boundary?: any;
  }[];
  stations: {
    id: string;
    name: string;
    coordinate: { lat: number; lng: number };
    totalTraffic: number;
    districtName: string;
  }[];
}
```

### 2. API 클라이언트 확장 (`lib/api-client.ts`)

```typescript
/**
 * 히트맵 데이터 가져오기
 */
async getHeatmapData(): Promise<ProcessedHeatmapData> {
  try {
    // TODO: 실제 API 엔드포인트로 교체
    // const response = await fetch(`${this.baseURL}/api/traffic/heatmap`);
    
    // 현재는 샘플 데이터 사용
    const backendData = this.getSampleHeatmapData();
    
    return this.processHeatmapData(backendData);
  } catch (error) {
    console.error('히트맵 데이터 조회 실패:', error);
    return this.getDefaultHeatmapData();
  }
}
```

#### 샘플 데이터 생성
- 강남구, 마포구, 종로구 샘플 데이터 포함
- 각 구별로 2-3개 정류장 데이터 제공
- 실제 서울시 좌표 기준으로 작성

#### 데이터 변환 로직
- 백엔드 구조 → 프론트엔드 처리용 구조 변환
- 구 중심 좌표 계산 (해당 구 정류장들의 평균 좌표)
- 모든 정류장 데이터를 평면화하여 검색 최적화

### 3. Leaflet 히트맵 레이어 개발 (`components/heatmap-layer.tsx`)

#### 기존 파일 대체
기존의 정류장 기반 히트맵을 새로운 교통량 기반 히트맵으로 완전 교체했습니다.

#### 주요 기능
```typescript
interface HeatmapLayerProps {
  data: HeatmapPoint[];
  showHeatmap: boolean;
  mode: "districts" | "stations"; // 구별 vs 정류장별
  intensity?: number;
  radius?: number;
  onPointClick?: (point: HeatmapPoint) => void;
}
```

#### 시각적 개선사항
- **교통량 정규화**: 최대/최소값 기준 0-1 범위로 정규화
- **동적 반지름**: 구별 히트맵은 5배 큰 반지름 사용
- **색상 그라데이션**: 노랑→초록→파랑 계열로 변경
```typescript
gradient: {
  0.0: "#ffffd9", // 밝은 노랑 (낮은 교통량)
  0.1: "#edf8b1", 
  0.2: "#c7e9b4", 
  0.4: "#7fcdbb", 
  0.6: "#41b6c4", 
  0.8: "#1d91c0", 
  0.9: "#225ea8", 
  1.0: "#0c2c84"  // 남색 (높은 교통량)
}
```

#### 인터랙티브 요소
- 투명한 마커를 통한 클릭 이벤트 지원
- 호버 시 교통량 정보 팝업 표시
- 구별/정류장별 다른 팝업 내용 제공

### 4. SimpleMap 컴포넌트 통합 (`components/simple-map.tsx`)

#### Props 확장
```typescript
interface SimpleMapProps {
  // 기존 props...
  
  // 새로운 히트맵 관련 props
  heatmapData?: HeatmapPoint[];
  heatmapMode?: "districts" | "stations";
  useNewHeatmap?: boolean;
  onHeatmapPointClick?: (point: HeatmapPoint) => void;
}
```

#### 조건부 렌더링
```typescript
{showHeatmap && !useNewHeatmap && busStops.length > 0 && (
  <CircleOverlayLayer /> // 기존 원형 오버레이
)}

{showHeatmap && useNewHeatmap && heatmapData.length > 0 && (
  <HeatmapLayer /> // 새로운 히트맵
)}
```

### 5. 대시보드 통합 (`components/ddf-dashboard.tsx`)

#### 상태 관리 추가
```typescript
// 히트맵 관련 상태
const [heatmapData, setHeatmapData] = useState<ProcessedHeatmapData | null>(null);
const [heatmapLoading, setHeatmapLoading] = useState(false);
const [heatmapMode, setHeatmapMode] = useState<"districts" | "stations">("districts");

// 지도 설정에 새로운 히트맵 옵션 추가
const [mapSettings, setMapSettings] = useState({
  // ...기존 설정
  useNewHeatmap: true, // 새로운 히트맵 사용 여부
});
```

#### 동적 모드 전환 로직
```typescript
// 히트맵 데이터 처리
const getHeatmapDisplayData = () => {
  if (!heatmapData) return [];
  
  if (heatmapMode === "districts") {
    // 구별 히트맵: 모든 구의 데이터 표시
    return heatmapData.districts.map(district => ({
      coordinate: district.coordinate,
      totalTraffic: district.totalTraffic,
      name: district.name,
      id: district.name
    }));
  } else {
    // 정류장별 히트맵: 선택된 구의 정류장들만 표시
    return heatmapData.stations
      .filter(station => station.districtName === selectedRegion)
      .map(station => ({
        coordinate: station.coordinate,
        totalTraffic: station.totalTraffic,
        name: station.name,
        id: station.id
      }));
  }
};
```

#### 이벤트 핸들러
- **구 클릭**: 자동으로 정류장별 히트맵으로 전환
- **히트맵 포인트 클릭**: 구 선택 시 해당 구로 이동

## 사용자 경험

### 1. 초기 상태
- 서울시 전체 보기
- 각 구별 총 교통량을 기준으로 한 히트맵 표시

### 2. 구 선택
- 지도에서 구 경계 클릭 또는 히트맵 포인트 클릭
- 해당 구의 정류장별 교통량 히트맵으로 자동 전환

### 3. 시각적 피드백
- 구별 히트맵: 큰 반지름, 낮은 블러
- 정류장별 히트맵: 작은 반지름, 높은 정밀도
- 교통량에 따른 색상 그라데이션

## 기술적 특징

### 1. 확장성
- 백엔드 API 연동 준비 완료
- Swagger 문서 완성 시 쉬운 엔드포인트 교체 가능

### 2. 성능 최적화
- 메모이제이션을 통한 불필요한 리렌더링 방지
- 조건부 렌더링으로 필요한 레이어만 로드

### 3. 호환성
- 기존 원형 오버레이와 새 히트맵 선택 가능
- 점진적 마이그레이션 지원

## 향후 작업

1. **실제 API 연동**: Swagger 문서 완료 시 실제 엔드포인트 연결
2. **성능 개선**: 대용량 데이터 처리 시 가상화 적용 검토
3. **추가 인터랙션**: 드릴다운, 필터링 등 고급 기능 추가

## 파일 변경 사항

### 새로 생성된 파일
- 없음 (기존 파일 수정/확장)

### 수정된 파일
1. **lib/api-types.ts**: 히트맵 관련 타입 정의 추가
2. **lib/api-client.ts**: 히트맵 데이터 API 메서드 추가
3. **components/heatmap-layer.tsx**: 완전히 새로운 구조로 재작성
4. **components/simple-map.tsx**: 새 히트맵 레이어 통합
5. **components/ddf-dashboard.tsx**: 히트맵 상태 관리 및 이벤트 핸들러 추가

## 코드 품질

- TypeScript 타입 안전성 보장
- 에러 핸들링 및 폴백 메커니즘 구현
- 콘솔 로깅을 통한 디버깅 지원
- 반응형 설계 및 접근성 고려

---

*이 개발 로그는 백엔드 데이터 구조 통합 및 동적 히트맵 시스템 구현 작업을 기록합니다.*