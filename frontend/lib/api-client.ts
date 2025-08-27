import { BackendTrafficData, RegionDetailData, BackendHeatmapData, ProcessedHeatmapData } from './api-types';
import { transformTrafficData, calculateTotalPassengers, calculatePeakHourPassengers, sampleBackendData } from './data-transformer';

/**
 * API 클라이언트 - 실제 백엔드 연동용
 * 현재는 샘플 데이터로 동작, Swagger 문서 완료 시 실제 API로 교체 예정
 */
class TrafficApiClient {
  private baseURL: string = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

  /**
   * 지역별 교통 데이터 가져오기
   * @param region 지역명 (예: "강남구", "마포구", "전체")
   * @param month 월 (예: "01")
   */
  async getRegionTrafficData(region: string, month: string): Promise<RegionDetailData> {
    try {
      // TODO: 실제 API 엔드포인트로 교체
      // const response = await fetch(`${this.baseURL}/api/traffic/region/${region}?month=${month}`);
      // const backendData: BackendTrafficData = await response.json();
      
      // 현재는 샘플 데이터 사용
      const backendData = this.getSampleDataForRegion(region);
      
      // 백엔드 데이터를 프론트엔드 형태로 변환
      const hourlyPattern = transformTrafficData(backendData);
      
      // 총합 계산 (평일 기준)
      const totals = calculateTotalPassengers(hourlyPattern.weekday);
      const peakHour = calculatePeakHourPassengers(hourlyPattern.weekday);
      
      return {
        peakHourPassengers: peakHour,
        boardingAlighting: totals,
        hourlyPattern,
      };
      
    } catch (error) {
      console.error(`지역 ${region} 교통 데이터 조회 실패:`, error);
      
      // 에러 시 기본값 반환
      return this.getDefaultRegionData();
    }
  }

  /**
   * 지역별 샘플 데이터 제공 (개발용)
   */
  private getSampleDataForRegion(region: string): BackendTrafficData {
    // 지역별로 약간의 변화를 주어 샘플 데이터 제공
    const regionMultiplier = this.getRegionMultiplier(region);
    
    return {
      weekday_patterns: sampleBackendData.weekday_patterns.map(item => ({
        ...item,
        avg_ride_passengers: item.avg_ride_passengers * regionMultiplier.ride,
        avg_alight_passengers: item.avg_alight_passengers * regionMultiplier.alight,
        avg_total_passengers: item.avg_total_passengers * regionMultiplier.total,
      })),
      weekend_patterns: sampleBackendData.weekend_patterns?.map(item => ({
        ...item,
        avg_ride_passengers: item.avg_ride_passengers * regionMultiplier.ride * 0.8, // 주말은 80%
        avg_alight_passengers: item.avg_alight_passengers * regionMultiplier.alight * 0.8,
        avg_total_passengers: item.avg_total_passengers * regionMultiplier.total * 0.8,
      })) || [],
    };
  }

  /**
   * 지역별 승수 (지역 특성 반영)
   */
  private getRegionMultiplier(region: string) {
    const multipliers: Record<string, { ride: number; alight: number; total: number }> = {
      '강남구': { ride: 1.5, alight: 1.4, total: 1.45 }, // 업무지구 특성
      '마포구': { ride: 1.2, alight: 1.3, total: 1.25 },  // 문화지구 특성
      '전체': { ride: 1.0, alight: 1.0, total: 1.0 },     // 기본값
    };
    
    return multipliers[region] || multipliers['전체'];
  }

  /**
   * 기본 지역 데이터 (에러 시 반환)
   */
  private getDefaultRegionData(): RegionDetailData {
    return {
      peakHourPassengers: 0,
      boardingAlighting: {
        totalBoarding: 0,
        totalAlighting: 0,
        netFlow: 0,
      },
      hourlyPattern: {
        weekday: [],
        weekend: [],
      },
    };
  }

  /**
   * 히트맵 데이터 가져오기
   */
  async getHeatmapData(): Promise<ProcessedHeatmapData> {
    try {
      // TODO: 실제 API 엔드포인트로 교체
      // const response = await fetch(`${this.baseURL}/api/traffic/heatmap`);
      // const backendData: BackendHeatmapData = await response.json();
      
      // 현재는 샘플 데이터 사용
      const backendData = this.getSampleHeatmapData();
      
      // 백엔드 데이터를 프론트엔드 처리용으로 변환
      return this.processHeatmapData(backendData);
      
    } catch (error) {
      console.error('히트맵 데이터 조회 실패:', error);
      
      // 에러 시 기본값 반환
      return this.getDefaultHeatmapData();
    }
  }

  /**
   * 샘플 히트맵 데이터 제공 (개발용)
   */
  private getSampleHeatmapData(): BackendHeatmapData {
    return {
      seoul_boundary: "서울시 전체 경계",
      districts: [
        {
          district_name: "강남구",
          boundary: "강남구 경계 좌표",
          total_traffic: 485200,
          stations: [
            {
              station_id: "100000001",
              coordinate: { lat: 37.4979, lng: 127.0276 },
              total_traffic: 15420
            },
            {
              station_id: "100000002", 
              coordinate: { lat: 37.5012, lng: 127.0396 },
              total_traffic: 12350
            },
            {
              station_id: "100000003",
              coordinate: { lat: 37.4998, lng: 127.0254 },
              total_traffic: 18900
            }
          ]
        },
        {
          district_name: "마포구",
          boundary: "마포구 경계 좌표", 
          total_traffic: 320500,
          stations: [
            {
              station_id: "200000001",
              coordinate: { lat: 37.5565, lng: 126.9239 },
              total_traffic: 22100
            },
            {
              station_id: "200000002",
              coordinate: { lat: 37.5511, lng: 126.9140 },
              total_traffic: 19800
            }
          ]
        },
        {
          district_name: "종로구", 
          boundary: "종로구 경계 좌표",
          total_traffic: 280700,
          stations: [
            {
              station_id: "300000001",
              coordinate: { lat: 37.5735, lng: 126.9788 },
              total_traffic: 16500
            }
          ]
        }
      ]
    };
  }

  /**
   * 백엔드 히트맵 데이터를 프론트엔드 처리용으로 변환
   */
  private processHeatmapData(backendData: BackendHeatmapData): ProcessedHeatmapData {
    // 구 중심 좌표 계산 (해당 구 정류장들의 평균 좌표)
    const districts = backendData.districts.map(district => {
      const stations = district.stations;
      const centerLat = stations.reduce((sum, station) => sum + station.coordinate.lat, 0) / stations.length;
      const centerLng = stations.reduce((sum, station) => sum + station.coordinate.lng, 0) / stations.length;
      
      return {
        name: district.district_name,
        totalTraffic: district.total_traffic,
        coordinate: { lat: centerLat, lng: centerLng },
        boundary: district.boundary
      };
    });

    // 모든 정류장을 평면화하여 추출
    const stations = backendData.districts.flatMap(district =>
      district.stations.map(station => ({
        id: station.station_id,
        name: `정류장 ${station.station_id}`, // 실제로는 백엔드에서 이름을 제공받을 예정
        coordinate: station.coordinate,
        totalTraffic: station.total_traffic,
        districtName: district.district_name
      }))
    );

    return {
      districts,
      stations
    };
  }

  /**
   * 기본 히트맵 데이터 (에러 시 반환)
   */
  private getDefaultHeatmapData(): ProcessedHeatmapData {
    return {
      districts: [],
      stations: []
    };
  }
}

// 싱글톤 인스턴스 export
export const trafficApiClient = new TrafficApiClient();