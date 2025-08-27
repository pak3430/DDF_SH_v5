# DDF Seoul Transport Dashboard

DDF (Demand Responsive Transit) 서울 교통 대시보드는 서울시 버스 정류장 데이터를 활용한 교통 현황 분석 및 시각화 웹 애플리케이션입니다.

## 프로젝트 개요

- **기술스택**: Next.js 15.2.4, React 19, TypeScript, Leaflet.js, shadcn/ui
- **목적**: 서울시 버스 정류장 데이터(100,415개 정류장)를 활용한 실시간 교통 현황 분석
- **데이터**: 서울시 교통 공개 API 및 지리정보 데이터

## 주요 기능

### 🗺️ 지도 시각화
- **서울시 전체 지도**: Leaflet.js 기반 인터랙티브 지도
- **버스 정류장 클러스터링**: 줌 레벨에 따른 동적 마커 클러스터링
- **자치구 경계 표시**: 25개 자치구 실제 행정구역 경계
- **다중 레이어 시스템**: 클러스터링, 원형 오버레이, 자치구 경계 토글

### 📊 대시보드
- **실시간 컨트롤**: 지도 레이어 켜기/끄기, 지도 스타일 변경
- **정류장 타입별 분류**: 일반(파란색), 교차로(초록색), 터미널/IC(주황색)
- **상세 정보 팝업**: 정류장명, ID, 좌표, 활성 상태 표시

### 🎛️ 사용자 인터페이스
- **지도 스타일**: minimal, standard, satellite 선택
- **범례 시스템**: 정류장 타입별 색상 코딩
- **반응형 디자인**: 데스크톱 및 모바일 지원

## 기술적 특징

- **SSR 최적화**: Next.js App Router 및 동적 임포트 활용
- **성능 최적화**: 대용량 CSV 데이터 스트리밍 처리
- **모듈식 컴포넌트**: 재사용 가능한 레이어 및 지도 컴포넌트
- **타입 안전성**: TypeScript로 완전한 타입 정의

## Getting Started

### 개발 서버 실행

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

[http://localhost:3000](http://localhost:3000)에서 애플리케이션을 확인할 수 있습니다.

### 빌드 및 배포

```bash
# 프로덕션 빌드
npm run build

# 프로덕션 서버 시작
npm run start

# 코드 린팅
npm run lint
```

## 프로젝트 구조

```
frontend/
├── app/                          # Next.js App Router
│   ├── page.tsx                 # 메인 페이지
│   └── map/page.tsx            # 지도 전용 페이지
├── components/                   # React 컴포넌트
│   ├── ddf-dashboard.tsx        # 메인 대시보드
│   ├── seoul-transport-map.tsx  # 교통 지도 컴포넌트
│   ├── map-cluster-layer.tsx    # 클러스터링 레이어
│   ├── circle-overlay-layer.tsx # 원형 오버레이 레이어
│   ├── seoul-districts-layer.tsx# 자치구 경계 레이어
│   └── ui/                      # shadcn/ui 컴포넌트
├── public/data/                  # 데이터 파일
│   ├── seoul_node_info.csv      # 버스 정류장 데이터
│   ├── seoul_districts.json     # 자치구 정보
│   └── seoul_municipalities_geo_simple.json # 자치구 GeoJSON
└── lib/                         # 유틸리티 함수
    └── csv-loader.ts           # CSV 데이터 로더
```

## 데이터 소스

- **서울시 버스 정류장**: 100,415개 정류장 좌표 및 메타데이터
- **자치구 경계**: 서울시 25개 자치구 GeoJSON 폴리곤 데이터
- **POI 및 노선 정보**: 관심지점 및 버스 노선 연결 정보

## 기술 스택

- **프론트엔드**: Next.js 15, React 19, TypeScript
- **지도**: Leaflet.js, react-leaflet
- **UI 컴포넌트**: shadcn/ui, Radix UI
- **스타일링**: Tailwind CSS
- **차트**: Recharts
- **데이터 처리**: Papa Parse (CSV)

## 문서

더 자세한 개발 과정 및 기술적 세부사항은 [docs/DEVELOPMENT_LOG.md](../docs/DEVELOPMENT_LOG.md)를 참고하세요.

## Deploy on Vercel

이 Next.js 앱을 배포하는 가장 쉬운 방법은 [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme)을 사용하는 것입니다.

자세한 배포 방법은 [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying)을 참고하세요.