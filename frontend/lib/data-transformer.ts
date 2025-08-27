import { BackendTrafficData, ChartTrafficData, ChartHourlyData, BackendHourlyPattern } from './api-types';

/**
 * 시간을 2자리 문자열로 변환 (0 -> "00", 6 -> "06")
 */
function formatHour(hour: number): string {
  return hour.toString().padStart(2, '0');
}

/**
 * 백엔드 평균값을 차트용 정수로 스케일링
 * 평균 0.65명 -> 실제 승객수로 변환 (예: 650명)
 */
function scalePassengerData(avgValue: number, scaleFactor: number = 1000): number {
  return Math.round(avgValue * scaleFactor);
}

/**
 * 백엔드 시간대별 패턴을 차트 데이터로 변환
 */
function transformHourlyPattern(backendPattern: BackendHourlyPattern[]): ChartHourlyData[] {
  return backendPattern.map((item) => ({
    hour: formatHour(item.hour),
    boarding: scalePassengerData(item.avg_ride_passengers),
    alighting: scalePassengerData(item.avg_alight_passengers),
  }));
}

/**
 * 백엔드 교통 데이터를 차트 형태로 변환
 */
export function transformTrafficData(backendData: BackendTrafficData): ChartTrafficData {
  const weekday = transformHourlyPattern(backendData.weekday_patterns);
  const weekend = backendData.weekend_patterns 
    ? transformHourlyPattern(backendData.weekend_patterns)
    : []; // weekend 데이터가 없으면 빈 배열

  return {
    weekday,
    weekend,
  };
}

/**
 * 시간대별 패턴에서 총합 계산
 */
export function calculateTotalPassengers(hourlyData: ChartHourlyData[]): {
  totalBoarding: number;
  totalAlighting: number;
  netFlow: number;
} {
  const totalBoarding = hourlyData.reduce((sum, item) => sum + item.boarding, 0);
  const totalAlighting = hourlyData.reduce((sum, item) => sum + item.alighting, 0);
  const netFlow = totalBoarding - totalAlighting;

  return {
    totalBoarding,
    totalAlighting,
    netFlow,
  };
}

/**
 * 피크 시간대 승객수 계산 (가장 높은 시간대)
 */
export function calculatePeakHourPassengers(hourlyData: ChartHourlyData[]): number {
  if (hourlyData.length === 0) return 0;
  
  const maxPassengers = Math.max(
    ...hourlyData.map(item => item.boarding + item.alighting)
  );
  
  return maxPassengers;
}

/**
 * 샘플 백엔드 데이터 (개발용)
 */
export const sampleBackendData: BackendTrafficData = {
  weekday_patterns: [
    { hour: 0, avg_ride_passengers: 0.6546112709230264, avg_alight_passengers: 0.7873486881479622, avg_total_passengers: 1.4419599590709886 },
    { hour: 1, avg_ride_passengers: 0.20137845821186556, avg_alight_passengers: 0.21973087244435005, avg_total_passengers: 0.4211093306562156 },
    { hour: 2, avg_ride_passengers: 0.1310751587929803, avg_alight_passengers: 0.13642102824427481, avg_total_passengers: 0.26749618703725513 },
    { hour: 3, avg_ride_passengers: 0.09561128526645768, avg_alight_passengers: 0.09561128526645768, avg_total_passengers: 0.19122257053291536 },
    { hour: 4, avg_ride_passengers: 0.12374331550802139, avg_alight_passengers: 0.1310751587929803, avg_total_passengers: 0.2548184743009617 },
    { hour: 5, avg_ride_passengers: 0.4282655246252677, avg_alight_passengers: 0.3689066059225513, avg_total_passengers: 0.797172130547819 },
    { hour: 6, avg_ride_passengers: 1.2453581661891117, avg_alight_passengers: 0.6236180904522613, avg_total_passengers: 1.868976256641373 },
    { hour: 7, avg_ride_passengers: 2.5501335559265442, avg_alight_passengers: 1.456781871345029, avg_total_passengers: 4.006915427271573 },
    { hour: 8, avg_ride_passengers: 3.4228187134502923, avg_alight_passengers: 2.690909090909091, avg_total_passengers: 6.113727804359383 },
    { hour: 9, avg_ride_passengers: 2.178770949720671, avg_alight_passengers: 2.134502923976608, avg_total_passengers: 4.313273873697279 },
    { hour: 10, avg_ride_passengers: 1.4567818713450293, avg_alight_passengers: 1.550802139037433, avg_total_passengers: 3.007584010382462 },
    { hour: 11, avg_ride_passengers: 1.2280375426621161, avg_alight_passengers: 1.3404825737265416, avg_total_passengers: 2.5685201163886577 },
    { hour: 12, avg_ride_passengers: 1.6040462427745665, avg_alight_passengers: 1.797172130547819, avg_total_passengers: 3.4012183732223855 },
    { hour: 13, avg_ride_passengers: 1.3918713450292398, avg_alight_passengers: 1.2773109243697479, avg_total_passengers: 2.6691822693989877 },
    { hour: 14, avg_ride_passengers: 1.1787564766839378, avg_alight_passengers: 1.1294573643410853, avg_total_passengers: 2.308213841025023 },
    { hour: 15, avg_ride_passengers: 1.5548523206751055, avg_alight_passengers: 1.4387290969899666, avg_total_passengers: 2.993581417665072 },
    { hour: 16, avg_ride_passengers: 1.9631148867313915, avg_alight_passengers: 1.7129629629629628, avg_total_passengers: 3.676077849694354 },
    { hour: 17, avg_ride_passengers: 2.3680267558528428, avg_alight_passengers: 2.6166890080428956, avg_total_passengers: 4.9847157638957384 },
    { hour: 18, avg_ride_passengers: 2.738095238095238, avg_alight_passengers: 3.0478187134502923, avg_total_passengers: 5.785913951545531 },
    { hour: 19, avg_ride_passengers: 1.959893048128342, avg_alight_passengers: 2.1330695750886524, avg_total_passengers: 4.092962623216994 },
    { hour: 20, avg_ride_passengers: 1.1145140023587468, avg_alight_passengers: 1.1645140023587468, avg_total_passengers: 2.279028004717494 },
    { hour: 21, avg_ride_passengers: 0.7348484848484849, avg_alight_passengers: 0.8501335559265442, avg_total_passengers: 1.584982040775029 },
    { hour: 22, avg_ride_passengers: 0.5985267558528428, avg_alight_passengers: 0.6951458515283843, avg_total_passengers: 1.293672607381227 },
    { hour: 23, avg_ride_passengers: 0.7115749703341902, avg_alight_passengers: 0.818713450292398, avg_total_passengers: 1.5302884206265883 }
  ],
  weekend_patterns: [
    { hour: 0, avg_ride_passengers: 0.4546112709230264, avg_alight_passengers: 0.5873486881479622, avg_total_passengers: 1.0419599590709886 },
    { hour: 1, avg_ride_passengers: 0.15137845821186556, avg_alight_passengers: 0.16973087244435005, avg_total_passengers: 0.3211093306562156 },
    // ... 나머지는 평일보다 낮은 값들로 설정
    { hour: 6, avg_ride_passengers: 0.8453581661891117, avg_alight_passengers: 0.4236180904522613, avg_total_passengers: 1.268976256641373 },
    { hour: 7, avg_ride_passengers: 1.5501335559265442, avg_alight_passengers: 0.856781871345029, avg_total_passengers: 2.406915427271573 },
    { hour: 8, avg_ride_passengers: 2.0228187134502923, avg_alight_passengers: 1.590909090909091, avg_total_passengers: 3.613727804359383 },
    { hour: 9, avg_ride_passengers: 2.478770949720671, avg_alight_passengers: 2.534502923976608, avg_total_passengers: 5.013273873697279 },
    { hour: 10, avg_ride_passengers: 2.8567818713450293, avg_alight_passengers: 2.850802139037433, avg_total_passengers: 5.707584010382462 },
    { hour: 11, avg_ride_passengers: 3.2280375426621161, avg_alight_passengers: 3.1404825737265416, avg_total_passengers: 6.3685201163886577 },
    { hour: 12, avg_ride_passengers: 3.4040462427745665, avg_alight_passengers: 3.297172130547819, avg_total_passengers: 6.7012183732223855 },
    { hour: 13, avg_ride_passengers: 3.1918713450292398, avg_alight_passengers: 3.0773109243697479, avg_total_passengers: 6.2691822693989877 },
    { hour: 14, avg_ride_passengers: 2.8787564766839378, avg_alight_passengers: 2.7294573643410853, avg_total_passengers: 5.608213841025023 },
    { hour: 15, avg_ride_passengers: 2.6548523206751055, avg_alight_passengers: 2.5387290969899666, avg_total_passengers: 5.193581417665072 },
    { hour: 16, avg_ride_passengers: 2.3631148867313915, avg_alight_passengers: 2.2129629629629628, avg_total_passengers: 4.576077849694354 },
    { hour: 17, avg_ride_passengers: 1.9680267558528428, avg_alight_passengers: 1.8166890080428956, avg_total_passengers: 3.7847157638957384 },
    { hour: 18, avg_ride_passengers: 1.638095238095238, avg_alight_passengers: 1.5478187134502923, avg_total_passengers: 3.185913951545531 },
    { hour: 19, avg_ride_passengers: 1.359893048128342, avg_alight_passengers: 1.3330695750886524, avg_total_passengers: 2.692962623216994 },
    { hour: 20, avg_ride_passengers: 0.9145140023587468, avg_alight_passengers: 0.9645140023587468, avg_total_passengers: 1.879028004717494 },
    { hour: 21, avg_ride_passengers: 0.6348484848484849, avg_alight_passengers: 0.7501335559265442, avg_total_passengers: 1.384982040775029 },
    { hour: 22, avg_ride_passengers: 0.4985267558528428, avg_alight_passengers: 0.5951458515283843, avg_total_passengers: 1.093672607381227 },
    { hour: 23, avg_ride_passengers: 0.5115749703341902, avg_alight_passengers: 0.618713450292398, avg_total_passengers: 1.1302884206265883 }
  ]
};