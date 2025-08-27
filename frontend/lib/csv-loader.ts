import Papa from 'papaparse';

export interface BusStopNode {
  노드ID: string;
  노드순번: string;
  노드유형: string;
  노드명: string;
  노드설명: string;
  좌표X: string;
  좌표Y: string;
  맵핑좌표X: string;
  맵핑좌표Y: string;
  지역ID: string;
  정류장번호: string;
  사용여부: string;
  표준코드여부: string;
}

export interface POIInfo {
  CATEGORY: string;
  NO: string;
  AREA_CD: string;
  AREA_NM: string;
  ENG_NM: string;
}

export interface ProcessedBusStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: number;
  stopNumber: string;
  isActive: boolean;
  description?: string;
}

export interface ProcessedPOI {
  id: string;
  name: string;
  category: string;
  code: string;
  englishName: string;
  weight: number; // 중요도 가중치
}

/**
 * CSV 파일을 파싱하여 버스정류장 데이터를 반환
 */
export async function loadBusStopData(filePath: string = '/data/seoul_node_info.csv'): Promise<ProcessedBusStop[]> {
  try {
    const response = await fetch(filePath);
    const csvText = await response.text();
    
    return new Promise((resolve, reject) => {
      Papa.parse<BusStopNode>(csvText, {
        header: true,
        complete: (results) => {
          try {
            const processedData = results.data
              .filter(row => {
                // 유효한 좌표를 가진 활성 노드만 필터링
                const lat = parseFloat(row.좌표Y);
                const lng = parseFloat(row.좌표X);
                return (
                  row.사용여부 === '1' &&
                  !isNaN(lat) && !isNaN(lng) &&
                  lat > 37 && lat < 38 && // 서울 위도 범위
                  lng > 126 && lng < 128  // 서울 경도 범위
                );
              })
              .map(row => ({
                id: row.노드ID,
                name: row.노드명 || row.노드설명 || `정류장 ${row.노드ID}`,
                lat: parseFloat(row.좌표Y),
                lng: parseFloat(row.좌표X),
                type: parseInt(row.노드유형) || 0,
                stopNumber: row.정류장번호,
                isActive: row.사용여부 === '1',
                description: row.노드설명
              }));

            console.log(`✅ 버스정류장 데이터 로드 완료: ${processedData.length}개`);
            resolve(processedData);
          } catch (error: unknown) {
            reject(new Error(`데이터 처리 중 오류: ${error}`));
          }
        },
        error: (error: { message: string }) => {
          reject(new Error(`CSV 파싱 오류: ${error.message}`));
        }
      });
    });
  } catch (error) {
    throw new Error(`파일 로드 오류: ${error}`);
  }
}

/**
 * POI 데이터를 로드하고 가중치를 계산
 */
export async function loadPOIData(filePath: string = '/data/seoul_poi_info.csv'): Promise<ProcessedPOI[]> {
  try {
    const response = await fetch(filePath);
    const csvText = await response.text();
    
    return new Promise((resolve, reject) => {
      Papa.parse<POIInfo>(csvText, {
        header: true,
        complete: (results) => {
          try {
            const categoryWeights: { [key: string]: number } = {
              '관광특구': 1.0,
              '고궁·문화유산': 0.9,
              '발달상권': 0.8,
              '공원': 0.7,
              '대학교': 0.6,
              '의료시설': 0.8,
              '교통시설': 0.9
            };

            const processedData = results.data.map(row => ({
              id: row.AREA_CD,
              name: row.AREA_NM,
              category: row.CATEGORY,
              code: row.AREA_CD,
              englishName: row.ENG_NM,
              weight: categoryWeights[row.CATEGORY] || 0.5
            }));

            console.log(`✅ POI 데이터 로드 완료: ${processedData.length}개`);
            resolve(processedData);
          } catch (error: unknown) {
            reject(new Error(`POI 데이터 처리 중 오류: ${error}`));
          }
        },
        error: (error: { message: string }) => {
          reject(new Error(`POI CSV 파싱 오류: ${error.message}`));
        }
      });
    });
  } catch (error) {
    throw new Error(`POI 파일 로드 오류: ${error}`);
  }
}

/**
 * 지역별 데이터 집계 (구별 통계)
 */
export function aggregateByDistrict(busStops: ProcessedBusStop[]): { [district: string]: { count: number, density: number } } {
  const districtData: { [district: string]: ProcessedBusStop[] } = {};
  
  // 간단한 지역 분류 (실제로는 행정구역 API를 사용하는 것이 좋음)
  busStops.forEach(stop => {
    const district = getDistrictFromName(stop.name) || '기타';
    if (!districtData[district]) {
      districtData[district] = [];
    }
    districtData[district].push(stop);
  });

  const aggregated: { [district: string]: { count: number, density: number } } = {};
  
  Object.entries(districtData).forEach(([district, stops]) => {
    aggregated[district] = {
      count: stops.length,
      density: calculateDensity(stops) // 단위 면적당 정류장 수
    };
  });

  return aggregated;
}

/**
 * 정류장 이름에서 구 이름 추출 (간단한 예제)
 */
function getDistrictFromName(name: string): string | null {
  const districts = [
    '강남구', '강동구', '강북구', '강서구', '관악구', '광진구', '구로구', '금천구',
    '노원구', '도봉구', '동대문구', '동작구', '마포구', '서대문구', '서초구', '성동구',
    '성북구', '송파구', '양천구', '영등포구', '용산구', '은평구', '종로구', '중구', '중랑구'
  ];
  
  for (const district of districts) {
    if (name.includes(district.replace('구', ''))) {
      return district;
    }
  }
  
  return null;
}

/**
 * 밀도 계산 (간단한 예제 - 실제로는 지리적 범위를 고려해야 함)
 */
function calculateDensity(stops: ProcessedBusStop[]): number {
  if (stops.length < 2) return 0;
  
  const latRange = Math.max(...stops.map(s => s.lat)) - Math.min(...stops.map(s => s.lat));
  const lngRange = Math.max(...stops.map(s => s.lng)) - Math.min(...stops.map(s => s.lng));
  const area = latRange * lngRange;
  
  return area > 0 ? stops.length / area : 0;
}