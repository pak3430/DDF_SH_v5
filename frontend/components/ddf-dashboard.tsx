"use client";

import { useState, useCallback, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SimpleMap } from "@/components/simple-map";
import { RouteAnalysisContent } from "@/components/route-analysis-content";
import { trafficApiClient } from "@/lib/api-client";
import { RegionDetailData, ProcessedHeatmapData } from "@/lib/api-types";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Settings,
  FileText,
  BarChart3,
  Map,
  Clock,
  Zap,
  Home,
  Activity,
  Brain,
  ChevronRight,
  Bell,
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

type ActivePage =
  | "dashboard"
  | "traffic"
  | "demand"
  | "routes"
  | "reports"
  | "settings";

// Month names in Korean
const monthNames = [
  "1월",
  "2월",
  "3월",
  "4월",
  "5월",
  "6월",
  "7월",
  "8월",
  "9월",
  "10월",
  "11월",
  "12월",
];

// Seoul Districts Data
const seoulDistricts = [
  "강남구",
  "강동구",
  "강북구",
  "강서구",
  "관악구",
  "광진구",
  "구로구",
  "금천구",
  "노원구",
  "도봉구",
  "동대문구",
  "동작구",
  "마포구",
  "서대문구",
  "서초구",
  "성동구",
  "성북구",
  "송파구",
  "양천구",
  "영등포구",
  "용산구",
  "은평구",
  "종로구",
  "중구",
  "중랑구",
];

// Mock data with all 25 districts
const realTimeTraffic = [
  {
    district: "강남구",
    traffic: 85,
    congestion: "높음",
    avgSpeed: 25,
    incidents: 3,
  },
  {
    district: "강동구",
    traffic: 62,
    congestion: "보통",
    avgSpeed: 38,
    incidents: 1,
  },
  {
    district: "강북구",
    traffic: 58,
    congestion: "보통",
    avgSpeed: 41,
    incidents: 2,
  },
  {
    district: "강서구",
    traffic: 45,
    congestion: "낮음",
    avgSpeed: 45,
    incidents: 0,
  },
  {
    district: "관악구",
    traffic: 71,
    congestion: "보통",
    avgSpeed: 33,
    incidents: 2,
  },
  {
    district: "광진구",
    traffic: 67,
    congestion: "보통",
    avgSpeed: 35,
    incidents: 1,
  },
  {
    district: "구로구",
    traffic: 63,
    congestion: "보통",
    avgSpeed: 36,
    incidents: 2,
  },
  {
    district: "금천구",
    traffic: 52,
    congestion: "낮음",
    avgSpeed: 42,
    incidents: 1,
  },
  {
    district: "노원구",
    traffic: 48,
    congestion: "낮음",
    avgSpeed: 44,
    incidents: 0,
  },
  {
    district: "도봉구",
    traffic: 41,
    congestion: "낮음",
    avgSpeed: 47,
    incidents: 0,
  },
  {
    district: "동대문구",
    traffic: 69,
    congestion: "보통",
    avgSpeed: 34,
    incidents: 1,
  },
  {
    district: "동작구",
    traffic: 74,
    congestion: "높음",
    avgSpeed: 31,
    incidents: 2,
  },
  {
    district: "마포구",
    traffic: 78,
    congestion: "높음",
    avgSpeed: 29,
    incidents: 3,
  },
  {
    district: "서대문구",
    traffic: 65,
    congestion: "보통",
    avgSpeed: 37,
    incidents: 1,
  },
  {
    district: "서초구",
    traffic: 72,
    congestion: "보통",
    avgSpeed: 35,
    incidents: 1,
  },
  {
    district: "성동구",
    traffic: 66,
    congestion: "보통",
    avgSpeed: 36,
    incidents: 1,
  },
  {
    district: "성북구",
    traffic: 59,
    congestion: "보통",
    avgSpeed: 39,
    incidents: 1,
  },
  {
    district: "송파구",
    traffic: 68,
    congestion: "보통",
    avgSpeed: 38,
    incidents: 2,
  },
  {
    district: "양천구",
    traffic: 54,
    congestion: "낮음",
    avgSpeed: 43,
    incidents: 1,
  },
  {
    district: "영등포구",
    traffic: 76,
    congestion: "높음",
    avgSpeed: 30,
    incidents: 2,
  },
  {
    district: "용산구",
    traffic: 73,
    congestion: "높음",
    avgSpeed: 32,
    incidents: 2,
  },
  {
    district: "은평구",
    traffic: 56,
    congestion: "보통",
    avgSpeed: 40,
    incidents: 1,
  },
  {
    district: "종로구",
    traffic: 81,
    congestion: "높음",
    avgSpeed: 27,
    incidents: 3,
  },
  {
    district: "중구",
    traffic: 79,
    congestion: "높음",
    avgSpeed: 28,
    incidents: 2,
  },
  {
    district: "중랑구",
    traffic: 51,
    congestion: "낮음",
    avgSpeed: 43,
    incidents: 0,
  },
];

// 지역별 상세 분석 데이터
const detailedRegionData = {
  강남구: {
    peakHourPassengers: 15420,
    boardingAlighting: {
      totalBoarding: 8950,
      totalAlighting: 8670,
      netFlow: 280,
    },
    hourlyPattern: {
      weekday: [
        { hour: "06", boarding: 245, alighting: 123 },
        { hour: "07", boarding: 1250, alighting: 456 },
        { hour: "08", boarding: 2100, alighting: 890 },
        { hour: "09", boarding: 1680, alighting: 1340 },
        { hour: "10", boarding: 890, alighting: 950 },
        { hour: "11", boarding: 750, alighting: 820 },
        { hour: "12", boarding: 980, alighting: 1100 },
        { hour: "13", boarding: 850, alighting: 780 },
        { hour: "14", boarding: 720, alighting: 690 },
        { hour: "15", boarding: 950, alighting: 880 },
        { hour: "16", boarding: 1200, alighting: 1050 },
        { hour: "17", boarding: 1450, alighting: 1890 },
        { hour: "18", boarding: 1680, alighting: 2340 },
        { hour: "19", boarding: 1200, alighting: 1560 },
        { hour: "20", boarding: 680, alighting: 750 },
        { hour: "21", boarding: 450, alighting: 520 },
      ],
      weekend: [
        { hour: "06", boarding: 120, alighting: 80 },
        { hour: "07", boarding: 280, alighting: 180 },
        { hour: "08", boarding: 580, alighting: 420 },
        { hour: "09", boarding: 850, alighting: 650 },
        { hour: "10", boarding: 1200, alighting: 980 },
        { hour: "11", boarding: 1450, alighting: 1180 },
        { hour: "12", boarding: 1680, alighting: 1520 },
        { hour: "13", boarding: 1580, alighting: 1480 },
        { hour: "14", boarding: 1420, alighting: 1350 },
        { hour: "15", boarding: 1350, alighting: 1280 },
        { hour: "16", boarding: 1180, alighting: 1150 },
        { hour: "17", boarding: 980, alighting: 1050 },
        { hour: "18", boarding: 820, alighting: 950 },
        { hour: "19", boarding: 720, alighting: 850 },
        { hour: "20", boarding: 580, alighting: 680 },
        { hour: "21", boarding: 420, alighting: 480 },
      ]
    },
  },
  마포구: {
    peakHourPassengers: 12850,
    boardingAlighting: {
      totalBoarding: 7420,
      totalAlighting: 7180,
      netFlow: 240,
    },
    hourlyPattern: {
      weekday: [
        { hour: "06", boarding: 180, alighting: 95 },
        { hour: "07", boarding: 980, alighting: 340 },
        { hour: "08", boarding: 1650, alighting: 720 },
        { hour: "09", boarding: 1320, alighting: 1080 },
        { hour: "10", boarding: 720, alighting: 780 },
        { hour: "11", boarding: 620, alighting: 680 },
        { hour: "12", boarding: 820, alighting: 920 },
        { hour: "13", boarding: 710, alighting: 650 },
        { hour: "14", boarding: 590, alighting: 560 },
        { hour: "15", boarding: 780, alighting: 720 },
        { hour: "16", boarding: 980, alighting: 850 },
        { hour: "17", boarding: 1180, alighting: 1520 },
        { hour: "18", boarding: 1350, alighting: 1890 },
        { hour: "19", boarding: 980, alighting: 1280 },
        { hour: "20", boarding: 560, alighting: 620 },
        { hour: "21", boarding: 380, alighting: 420 },
      ],
      weekend: [
        { hour: "06", boarding: 95, alighting: 65 },
        { hour: "07", boarding: 220, alighting: 150 },
        { hour: "08", boarding: 480, alighting: 350 },
        { hour: "09", boarding: 720, alighting: 580 },
        { hour: "10", boarding: 980, alighting: 820 },
        { hour: "11", boarding: 1180, alighting: 980 },
        { hour: "12", boarding: 1350, alighting: 1250 },
        { hour: "13", boarding: 1280, alighting: 1220 },
        { hour: "14", boarding: 1150, alighting: 1120 },
        { hour: "15", boarding: 1080, alighting: 1050 },
        { hour: "16", boarding: 950, alighting: 980 },
        { hour: "17", boarding: 820, alighting: 880 },
        { hour: "18", boarding: 680, alighting: 750 },
        { hour: "19", boarding: 580, alighting: 680 },
        { hour: "20", boarding: 480, alighting: 550 },
        { hour: "21", boarding: 350, alighting: 380 },
      ]
    },
  },
  // 기본값 (전체 또는 다른 지역)
  default: {
    peakHourPassengers: 18500,
    boardingAlighting: {
      totalBoarding: 10500,
      totalAlighting: 10200,
      netFlow: 300,
    },
    hourlyPattern: {
      weekday: [
        { hour: "06", boarding: 320, alighting: 180 },
        { hour: "07", boarding: 1580, alighting: 650 },
        { hour: "08", boarding: 2650, alighting: 1200 },
        { hour: "09", boarding: 2100, alighting: 1680 },
        { hour: "10", boarding: 1150, alighting: 1250 },
        { hour: "11", boarding: 980, alighting: 1080 },
        { hour: "12", boarding: 1280, alighting: 1450 },
        { hour: "13", boarding: 1120, alighting: 1020 },
        { hour: "14", boarding: 950, alighting: 890 },
        { hour: "15", boarding: 1250, alighting: 1150 },
        { hour: "16", boarding: 1580, alighting: 1380 },
        { hour: "17", boarding: 1890, alighting: 2450 },
        { hour: "18", boarding: 2180, alighting: 3050 },
        { hour: "19", boarding: 1580, alighting: 2050 },
        { hour: "20", boarding: 890, alighting: 980 },
        { hour: "21", boarding: 580, alighting: 680 },
      ],
      weekend: [
        { hour: "06", boarding: 150, alighting: 100 },
        { hour: "07", boarding: 380, alighting: 220 },
        { hour: "08", boarding: 720, alighting: 520 },
        { hour: "09", boarding: 1080, alighting: 820 },
        { hour: "10", boarding: 1520, alighting: 1180 },
        { hour: "11", boarding: 1850, alighting: 1480 },
        { hour: "12", boarding: 2150, alighting: 1950 },
        { hour: "13", boarding: 2050, alighting: 1880 },
        { hour: "14", boarding: 1820, alighting: 1720 },
        { hour: "15", boarding: 1680, alighting: 1620 },
        { hour: "16", boarding: 1450, alighting: 1480 },
        { hour: "17", boarding: 1250, alighting: 1350 },
        { hour: "18", boarding: 1050, alighting: 1220 },
        { hour: "19", boarding: 880, alighting: 1080 },
        { hour: "20", boarding: 720, alighting: 850 },
        { hour: "21", boarding: 520, alighting: 620 },
      ]
    },
  },
};

// Monthly trend data for the past month (30 days)
const monthlyTrendData = [
  { day: "1일", traffic: 62, avgSpeed: 38 },
  { day: "2일", traffic: 58, avgSpeed: 41 },
  { day: "3일", traffic: 65, avgSpeed: 36 },
  { day: "4일", traffic: 71, avgSpeed: 33 },
  { day: "5일", traffic: 68, avgSpeed: 35 },
  { day: "6일", traffic: 55, avgSpeed: 42 },
  { day: "7일", traffic: 49, avgSpeed: 45 },
  { day: "8일", traffic: 73, avgSpeed: 32 },
  { day: "9일", traffic: 69, avgSpeed: 34 },
  { day: "10일", traffic: 66, avgSpeed: 36 },
  { day: "11일", traffic: 72, avgSpeed: 33 },
  { day: "12일", traffic: 75, avgSpeed: 31 },
  { day: "13일", traffic: 61, avgSpeed: 39 },
  { day: "14일", traffic: 57, avgSpeed: 43 },
  { day: "15일", traffic: 78, avgSpeed: 29 },
  { day: "16일", traffic: 74, avgSpeed: 31 },
  { day: "17일", traffic: 70, avgSpeed: 34 },
  { day: "18일", traffic: 67, avgSpeed: 35 },
  { day: "19일", traffic: 73, avgSpeed: 32 },
  { day: "20일", traffic: 59, avgSpeed: 40 },
  { day: "21일", traffic: 53, avgSpeed: 44 },
  { day: "22일", traffic: 76, avgSpeed: 30 },
  { day: "23일", traffic: 72, avgSpeed: 33 },
  { day: "24일", traffic: 68, avgSpeed: 35 },
  { day: "25일", traffic: 71, avgSpeed: 33 },
  { day: "26일", traffic: 69, avgSpeed: 34 },
  { day: "27일", traffic: 65, avgSpeed: 36 },
  { day: "28일", traffic: 63, avgSpeed: 37 },
  { day: "29일", traffic: 66, avgSpeed: 36 },
  { day: "30일", traffic: 64, avgSpeed: 37 },
];

// Regional comparison data (top 10 districts by traffic)
const regionalComparisonData = realTimeTraffic
  .sort((a, b) => b.traffic - a.traffic)
  .slice(0, 10)
  .map((district) => ({
    district: district.district,
    traffic: district.traffic,
    avgSpeed: district.avgSpeed,
  }));

// const hourlyTraffic = [
//   { hour: "00", traffic: 15, peak: false },
//   { hour: "06", traffic: 45, peak: false },
//   { hour: "07", traffic: 78, peak: true },
//   { hour: "08", traffic: 95, peak: true },
//   { hour: "09", traffic: 85, peak: true },
//   { hour: "12", traffic: 72, peak: false },
//   { hour: "17", traffic: 92, peak: true },
//   { hour: "18", traffic: 98, peak: true },
//   { hour: "19", traffic: 88, peak: true },
//   { hour: "21", traffic: 45, peak: false },
//   { hour: "23", traffic: 25, peak: false },
// ]

const vulnerableAreas = [
  {
    rank: 1,
    area: "금천구 시흥동",
    score: 92,
    population: 15000,
    accessibility: "매우낮음",
    priority: "최우선",
  },
  {
    rank: 2,
    area: "강서구 가양동",
    score: 88,
    population: 22000,
    accessibility: "낮음",
    priority: "최우선",
  },
  {
    rank: 3,
    area: "구로구 항동",
    score: 85,
    population: 18000,
    accessibility: "낮음",
    priority: "우선",
  },
  {
    rank: 4,
    area: "영등포구 신길동",
    score: 82,
    population: 25000,
    accessibility: "보통",
    priority: "우선",
  },
  {
    rank: 5,
    area: "동작구 상도동",
    score: 78,
    population: 20000,
    accessibility: "보통",
    priority: "검토",
  },
  {
    rank: 6,
    area: "도봉구 창동",
    score: 76,
    population: 17000,
    accessibility: "보통",
    priority: "검토",
  },
  {
    rank: 7,
    area: "노원구 상계동",
    score: 74,
    population: 19000,
    accessibility: "보통",
    priority: "검토",
  },
  {
    rank: 8,
    area: "중랑구 면목동",
    score: 72,
    population: 16000,
    accessibility: "보통",
    priority: "검토",
  },
  {
    rank: 9,
    area: "은평구 불광동",
    score: 70,
    population: 21000,
    accessibility: "보통",
    priority: "검토",
  },
  {
    rank: 10,
    area: "관악구 신림동",
    score: 68,
    population: 23000,
    accessibility: "보통",
    priority: "검토",
  },
];

const mstGcnModels = [
  { model: "교통취약지", accuracy: 97.2, prediction: 18500, confidence: 95 },
  { model: "출퇴근", accuracy: 94.8, prediction: 22300, confidence: 92 },
  { model: "관광형", accuracy: 91.5, prediction: 15800, confidence: 88 },
];


export function DDFDashboard() {
  const [activePage, setActivePage] = useState<ActivePage>("dashboard");
  const [selectedRegion, setSelectedRegion] = useState("전체");
  const [selectedModel, setSelectedModel] = useState("교통취약지");
  const [isRealTimeMode, setIsRealTimeMode] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<string>("1"); // 기본값을 1월로 설정

  // Navigation items
  const navigationItems = [
    { id: "dashboard", label: "대시보드 개요", icon: Home },
    { id: "traffic", label: "교통 분석", icon: Activity },
    { id: "demand", label: "수요 예측", icon: Brain },
    { id: "routes", label: "노선 분석", icon: Map },
    { id: "reports", label: "리포트", icon: FileText },
    { id: "settings", label: "설정", icon: Settings },
  ];

  // Filter traffic data based on selected region
  // const filteredTrafficData =
  //   selectedRegion === "전체" ? realTimeTraffic : realTimeTraffic.filter((item) => item.district === selectedRegion)

  // Render different page content based on active page
  const renderPageContent = () => {
    switch (activePage) {
      case "dashboard":
        return <DashboardContent selectedMonth={selectedMonth} />;
      case "traffic":
        return (
          <TrafficContent
            selectedMonth={selectedMonth}
            selectedRegion={selectedRegion}
            setSelectedRegion={setSelectedRegion}
          />
        );
      case "demand":
        return (
          <DemandContent
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
            selectedMonth={selectedMonth}
            selectedRegion={selectedRegion}
          />
        );
      case "routes":
        return <RouteAnalysisContent selectedMonth={selectedMonth} selectedRegion={selectedRegion} />;
      case "reports":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>월간 성과 리포트</CardTitle>
                  <CardDescription>주요 성과 지표 요약</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
                        📈 교통량 분석
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-lg font-bold text-blue-600">
                            64.2%
                          </div>
                          <div className="text-sm text-blue-600">
                            평균 교통량 지수
                          </div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-green-600">
                            +5.8%
                          </div>
                          <div className="text-sm text-green-600">
                            전월 대비 증가
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-green-50 rounded-lg">
                      <h4 className="font-medium text-green-800 mb-2 flex items-center gap-2">
                        🎯 수요 예측 정확도
                      </h4>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="text-center">
                          <div className="text-lg font-bold text-green-600">
                            97.2%
                          </div>
                          <div className="text-xs text-green-600">
                            교통취약지
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-600">
                            94.8%
                          </div>
                          <div className="text-xs text-blue-600">출퇴근</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-yellow-600">
                            91.5%
                          </div>
                          <div className="text-xs text-yellow-600">관광형</div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-purple-50 rounded-lg">
                      <h4 className="font-medium text-purple-800 mb-2 flex items-center gap-2">
                        🚌 서비스 품질
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>평균 대기시간:</span>
                          <span className="font-medium">6.2분</span>
                        </div>
                        <div className="flex justify-between">
                          <span>서비스 범위:</span>
                          <span className="font-medium">95%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>고객 만족도:</span>
                          <span className="font-medium">4.2/5.0</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <CardDescription>
                    {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터
                    (최종 업데이트: 2024-01-30 14:30)
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>취약지역 개선 현황</CardTitle>
                  <CardDescription>
                    교통취약지역 접근성 개선 효과
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {vulnerableAreas.slice(0, 5).map((area) => (
                      <div
                        key={area.rank}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-center">
                            <div className="text-lg font-bold">
                              #{area.rank}
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium">{area.area}</h4>
                            <p className="text-sm text-muted-foreground">
                              인구 {area.population.toLocaleString()}명
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-blue-600">
                            {area.score}점
                          </div>
                          <Badge
                            variant={
                              area.priority === "최우선"
                                ? "destructive"
                                : area.priority === "우선"
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {area.priority}
                          </Badge>
                        </div>
                      </div>
                    ))}
                    <div className="mt-4 p-4 bg-green-50 rounded-lg">
                      <h5 className="font-medium text-green-800 mb-2">
                        📊 개선 효과
                      </h5>
                      <div className="text-sm space-y-1">
                        <div>• 접근성 개선: 평균 25% 향상</div>
                        <div>• 이동시간 단축: 평균 12분 감소</div>
                        <div>• 교통비 절약: 월 평균 4.8만원</div>
                      </div>
                    </div>
                  </div>
                  <CardDescription>
                    {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터
                    (최종 업데이트: 2024-01-30 14:30)
                  </CardDescription>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>경제성 종합 평가</CardTitle>
                <CardDescription>
                  DRT 시스템의 종합적 경제성 평가
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-4 bg-red-50 rounded-lg text-center">
                    <h5 className="font-medium text-red-800 mb-2">
                      💸 재정적 ROI
                    </h5>
                    <div className="text-3xl font-bold text-red-600">
                      -61.0%
                    </div>
                    <div className="text-sm text-red-600 mt-1">5년 기준</div>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg text-center">
                    <h5 className="font-medium text-green-800 mb-2">
                      🌱 사회적 ROI
                    </h5>
                    <div className="text-3xl font-bold text-green-600">
                      +12.8%
                    </div>
                    <div className="text-sm text-green-600 mt-1">
                      사회적 편익 포함
                    </div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg text-center">
                    <h5 className="font-medium text-blue-800 mb-2">
                      ⚖️ 종합 평가
                    </h5>
                    <div className="text-3xl font-bold text-blue-600">B+</div>
                    <div className="text-sm text-blue-600 mt-1">도입 권장</div>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                  <h5 className="font-medium text-yellow-800 mb-3">
                    📋 정책 제언
                  </h5>
                  <div className="text-sm space-y-2">
                    <div>• 초기 3년간 정부 보조금 확대 필요</div>
                    <div>• 타 교통수단과의 연계 할인 도입</div>
                    <div>• 취약계층 대상 요금 할인 정책 검토</div>
                    <div>• 단계적 서비스 지역 확대 전략 수립</div>
                  </div>
                </div>
                <CardDescription>
                  {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터 (최종
                  업데이트: 2024-01-30 14:30)
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        );
      case "settings":
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>설정</CardTitle>
                <CardDescription>시스템 설정</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
                      ⚙️ 자동 업데이트 설정
                    </h4>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={isRealTimeMode}
                        onCheckedChange={setIsRealTimeMode}
                      />
                      <span className="text-sm">자동 업데이트 활성화</span>
                    </div>
                  </div>

                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-800 mb-3 flex items-center gap-2">
                      📈 데이터 범위 설정
                    </h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <Label>지역 선택</Label>
                        <Select
                          value={selectedRegion}
                          onValueChange={setSelectedRegion}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="전체">전체 지역</SelectItem>
                            {seoulDistricts.map((district) => (
                              <SelectItem key={district} value={district}>
                                {district}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="text-center">
                        <Label>월 선택</Label>
                        <Select
                          value={selectedMonth}
                          onValueChange={setSelectedMonth}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {monthNames.map((month, index) => (
                              <SelectItem
                                key={index + 1}
                                value={(index + 1).toString()}
                              >
                                {month}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>
                <CardDescription>
                  {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터 (최종
                  업데이트: 2024-01-30 14:30)
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        );
      default:
        return <DashboardContent selectedMonth={selectedMonth} />;
    }
  };

  return (
    <SidebarProvider>
      <Sidebar className="border-r">
        <SidebarHeader className="border-b px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">DDF 대시보드</h2>
              <p className="text-xs text-muted-foreground">
                DRT 수요예측 시스템
              </p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="px-4 py-4">
          {/* Navigation Menu */}
          <SidebarGroup>
            <SidebarGroupLabel>메뉴</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navigationItems.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      onClick={() => setActivePage(item.id as ActivePage)}
                      isActive={activePage === item.id}
                      className="w-full justify-start"
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                      {activePage === item.id && (
                        <ChevronRight className="ml-auto h-4 w-4" />
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Quick Stats */}
          <SidebarGroup>
            <SidebarGroupLabel>최신 현황</SidebarGroupLabel>
            <SidebarGroupContent>
              <div className="space-y-3 px-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">교통량</span>
                  <span className="font-medium">64.2%</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">평균속도</span>
                  <span className="font-medium">36.8km/h</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">수요예측</span>
                  <span className="font-medium">18,500</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">취약지</span>
                  <span className="font-medium">10개 지역</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">시스템</span>
                  <Badge variant="default" className="text-xs">
                    정상
                  </Badge>
                </div>
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        {/* Header */}
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6">
          <SidebarTrigger className="-ml-1" />
          <div className="flex flex-1 items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold">
                {navigationItems.find((item) => item.id === activePage)
                  ?.label || "대시보드"}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="전체">전체 지역</SelectItem>
                  {seoulDistricts.map((district) => (
                    <SelectItem key={district} value={district}>
                      {district}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {monthNames.map((month, index) => (
                    <SelectItem key={index + 1} value={(index + 1).toString()}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Switch
                  checked={isRealTimeMode}
                  onCheckedChange={setIsRealTimeMode}
                />
                <span className="text-sm">자동 업데이트</span>
              </div>
              <Button variant="outline" size="icon">
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Bell className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">{renderPageContent()}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

// Dashboard Content Component
function DashboardContent({ selectedMonth }: { selectedMonth: string }) {
  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">최신 교통량</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">64.2%</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
              평균 교통량 지수
            </div>
            <CardDescription>
              {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터 (최종
              업데이트: 2024-01-30 14:30)
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">평균 통행속도</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">36.8 km/h</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
              첨두시간 대비 -15%
            </div>
            <CardDescription>
              {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터 (최종
              업데이트: 2024-01-30 14:30)
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle>월간 교통량 트렌드</CardTitle>
            <CardDescription>최근 30일간 서울시 교통량 변화</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="traffic"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="교통량 (%)"
                />
                <Line
                  type="monotone"
                  dataKey="avgSpeed"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="평균속도 (km/h)"
                />
              </LineChart>
            </ResponsiveContainer>
            <CardDescription>
              {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터 (최종
              업데이트: 2024-01-30 14:30)
            </CardDescription>
          </CardContent>
        </Card>

        {/* Regional Comparison Chart */}
        <Card>
          <CardHeader>
            <CardTitle>지역별 교통량 비교</CardTitle>
            <CardDescription>교통량 상위 10개 구 비교</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={regionalComparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="district" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="traffic" fill="#3b82f6" name="교통량 (%)" />
                <Bar dataKey="avgSpeed" fill="#10b981" name="평균속도 (km/h)" />
              </BarChart>
            </ResponsiveContainer>
            <CardDescription>
              {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터 (최종
              업데이트: 2024-01-30 14:30)
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Traffic Content Component
function TrafficContent({
  selectedMonth,
  selectedRegion,
  setSelectedRegion,
}: {
  selectedMonth: string;
  selectedRegion: string;
  setSelectedRegion: (region: string) => void;
}) {
  // 평일/주말 선택 상태
  const [dayType, setDayType] = useState<'weekday' | 'weekend'>('weekday');
  
  // API 데이터 상태
  const [apiRegionData, setApiRegionData] = useState<RegionDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  
  // 히트맵 관련 상태
  const [heatmapData, setHeatmapData] = useState<ProcessedHeatmapData | null>(null);
  const [heatmapLoading, setHeatmapLoading] = useState(false);
  const [heatmapMode, setHeatmapMode] = useState<"districts" | "stations">("districts");
  
  // 지도 설정 상태
  const [mapSettings, setMapSettings] = useState({
    mapStyle: "minimal",
    showClusters: true,
    showDistricts: true,
    showHeatmap: false,
    useNewHeatmap: true, // 새로운 히트맵 사용 여부
    stopTypeFilters: {
      normal: true,      // 일반 정류장 (type: 0)
      intersection: true, // 교차로 (type: 101)
      terminal: true,    // 터미널/IC (type: 5, 6)
      inactive: true     // 비활성 정류장
    }
  });

  // API 데이터 로드
  useEffect(() => {
    const loadRegionData = async () => {
      setIsLoading(true);
      setApiError(null);
      
      try {
        const data = await trafficApiClient.getRegionTrafficData(selectedRegion, selectedMonth);
        setApiRegionData(data);
      } catch (error) {
        setApiError(error instanceof Error ? error.message : 'API 호출 실패');
        console.error('지역 데이터 로드 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadRegionData();
  }, [selectedRegion, selectedMonth]);
  
  // 히트맵 데이터 로드
  useEffect(() => {
    const loadHeatmapData = async () => {
      setHeatmapLoading(true);
      
      try {
        const data = await trafficApiClient.getHeatmapData();
        setHeatmapData(data);
        
        // 선택된 지역에 따라 히트맵 모드 결정
        if (selectedRegion === "전체") {
          setHeatmapMode("districts");
        } else {
          setHeatmapMode("stations");
        }
      } catch (error) {
        console.error('히트맵 데이터 로드 실패:', error);
      } finally {
        setHeatmapLoading(false);
      }
    };

    if (mapSettings.useNewHeatmap) {
      loadHeatmapData();
    }
  }, [selectedRegion, mapSettings.useNewHeatmap]);
  
  // API 데이터 또는 기본 하드코딩 데이터 사용
  const getRegionDetailData = (region: string) => {
    // API 데이터가 있으면 API 데이터 사용
    if (apiRegionData) {
      return apiRegionData;
    }
    
    // API 데이터가 없으면 기존 하드코딩 데이터 사용 (fallback)
    if (region === "전체") return detailedRegionData.default;
    return (
      detailedRegionData[region as keyof typeof detailedRegionData] ||
      detailedRegionData.default
    );
  };

  const regionData = getRegionDetailData(selectedRegion);
  
  // hourlyPattern 데이터 안전성 체크 및 기본값 제공
  const getHourlyPatternData = () => {
    const pattern = regionData.hourlyPattern;
    if (pattern && typeof pattern === 'object' && pattern[dayType]) {
      return pattern[dayType];
    }
    // 기본값 반환 (빈 배열)
    return [];
  };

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

  // 지역 클릭 핸들러를 useCallback으로 메모이제이션하여 불필요한 리렌더링 방지
  const handleDistrictClick = useCallback((districtName: string, districtCode: string) => {
    console.log(`🗺️ 자치구 클릭됨: ${districtName} (${districtCode})`);
    console.log(`📍 현재 선택된 지역: ${selectedRegion} → ${districtName}`);
    setSelectedRegion(districtName);
    
    // 히트맵 모드 전환
    if (mapSettings.useNewHeatmap) {
      setHeatmapMode(districtName === "전체" ? "districts" : "stations");
    }
  }, [setSelectedRegion, selectedRegion, mapSettings.useNewHeatmap]);

  // 히트맵 포인트 클릭 핸들러
  const handleHeatmapPointClick = useCallback((point: any) => {
    if (heatmapMode === "districts") {
      // 구 클릭 시 해당 구로 이동하고 정류장별 히트맵으로 전환
      console.log(`🔥 히트맵 구 클릭: ${point.name}`);
      setSelectedRegion(point.name);
      setHeatmapMode("stations");
    } else {
      // 정류장 클릭 시 상세 정보 표시 (필요시 구현)
      console.log(`🚏 히트맵 정류장 클릭: ${point.name} (${point.totalTraffic}명)`);
    }
  }, [heatmapMode, setSelectedRegion]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Map className="h-5 w-5" />
              교통 현황 지도
            </CardTitle>
            <CardDescription>서울시 전체 교통량 및 혼잡도</CardDescription>
          </CardHeader>
          <CardContent>
            {/* 지도 */}
            <div className="h-[400px] border rounded-lg overflow-hidden mb-4 relative z-0">
              <SimpleMap
                className="w-full h-full"
                mapStyle={
                  mapSettings.mapStyle as "minimal" | "standard" | "satellite"
                }
                showClusters={mapSettings.showClusters}
                showHeatmap={mapSettings.showHeatmap}
                showDistricts={mapSettings.showDistricts}
                height="100%"
                enableBounds={true}
                loadFullData={true}
                stopTypeFilters={mapSettings.stopTypeFilters}
                onDistrictClick={handleDistrictClick}
                heatmapData={getHeatmapDisplayData()}
                heatmapMode={heatmapMode}
                useNewHeatmap={mapSettings.useNewHeatmap}
                onHeatmapPointClick={handleHeatmapPointClick}
              />
            </div>

            {/* 지도 컨트롤 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
              <div className="space-y-2">
                <label className="text-sm font-medium">지도 스타일</label>
                <select
                  className="w-full p-2 border rounded text-sm"
                  value={mapSettings.mapStyle}
                  onChange={(e) =>
                    setMapSettings((prev) => ({
                      ...prev,
                      mapStyle: e.target.value,
                    }))
                  }
                >
                  <option value="minimal">미니멀</option>
                  <option value="standard">표준</option>
                  <option value="satellite">위성</option>
                </select>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="traffic-clusters"
                  checked={mapSettings.showClusters}
                  onChange={(e) =>
                    setMapSettings((prev) => ({
                      ...prev,
                      showClusters: e.target.checked,
                    }))
                  }
                />
                <label htmlFor="traffic-clusters" className="text-sm">
                  클러스터링
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="traffic-districts"
                  checked={mapSettings.showDistricts}
                  onChange={(e) =>
                    setMapSettings((prev) => ({
                      ...prev,
                      showDistricts: e.target.checked,
                    }))
                  }
                />
                <label htmlFor="traffic-districts" className="text-sm">
                  자치구 경계
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="traffic-circles"
                  checked={mapSettings.showHeatmap}
                  onChange={(e) =>
                    setMapSettings((prev) => ({
                      ...prev,
                      showHeatmap: e.target.checked,
                    }))
                  }
                />
                <label htmlFor="traffic-circles" className="text-sm">
                  원형 오버레이
                </label>
              </div>
            </div>

            {/* 정류장 타입 필터 */}
            {mapSettings.showHeatmap && (
              <div className="border-t pt-4">
                <h4 className="text-sm font-medium mb-3">정류장 타입 필터</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="filter-normal"
                      checked={mapSettings.stopTypeFilters.normal}
                      onChange={(e) =>
                        setMapSettings((prev) => ({
                          ...prev,
                          stopTypeFilters: {
                            ...prev.stopTypeFilters,
                            normal: e.target.checked,
                          },
                        }))
                      }
                    />
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <label htmlFor="filter-normal" className="text-xs">
                      일반 정류장
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="filter-intersection"
                      checked={mapSettings.stopTypeFilters.intersection}
                      onChange={(e) =>
                        setMapSettings((prev) => ({
                          ...prev,
                          stopTypeFilters: {
                            ...prev.stopTypeFilters,
                            intersection: e.target.checked,
                          },
                        }))
                      }
                    />
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <label htmlFor="filter-intersection" className="text-xs">
                      교차로
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="filter-terminal"
                      checked={mapSettings.stopTypeFilters.terminal}
                      onChange={(e) =>
                        setMapSettings((prev) => ({
                          ...prev,
                          stopTypeFilters: {
                            ...prev.stopTypeFilters,
                            terminal: e.target.checked,
                          },
                        }))
                      }
                    />
                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                    <label htmlFor="filter-terminal" className="text-xs">
                      터미널/IC
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="filter-inactive"
                      checked={mapSettings.stopTypeFilters.inactive}
                      onChange={(e) =>
                        setMapSettings((prev) => ({
                          ...prev,
                          stopTypeFilters: {
                            ...prev.stopTypeFilters,
                            inactive: e.target.checked,
                          },
                        }))
                      }
                    />
                    <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                    <label htmlFor="filter-inactive" className="text-xs">
                      비활성
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* 범례 */}
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-100 rounded flex items-center justify-center">
                  <div className="w-2 h-2 bg-blue-500 rounded"></div>
                </div>
                지도 범례
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span>일반 정류장</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>교차로</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span>터미널/IC</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                  <span>비활성</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>지역별 상세 분석</CardTitle>
            <CardDescription>선택된 지역의 교통 패턴 상세 정보</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                <h4 className="font-medium text-blue-800 flex items-center gap-2">
                  📍 분석 대상 지역
                </h4>
                <div className="text-lg font-bold text-blue-600 mt-1">
                  {selectedRegion === "전체" ? "서울시 전체" : selectedRegion}
                </div>
              </div>

              <div className="space-y-4 mt-6">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
                    ⏰ 첨두시간 탑승자
                  </h4>
                  <div className="text-2xl font-bold text-blue-600">
                    {regionData.peakHourPassengers.toLocaleString()}명
                  </div>
                  <div className="text-sm text-blue-600 mt-1">
                    오전 8-9시, 오후 6-7시 집중
                  </div>
                </div>

                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-3 flex items-center gap-2">
                    🚌 승하차 통합 데이터
                  </h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-600">
                        {regionData.boardingAlighting.totalBoarding.toLocaleString()}
                      </div>
                      <div className="text-sm text-green-600">총 승차</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-blue-600">
                        {regionData.boardingAlighting.totalAlighting.toLocaleString()}
                      </div>
                      <div className="text-sm text-blue-600">총 하차</div>
                    </div>
                    <div className="text-center">
                      <div
                        className={`text-lg font-bold ${
                          regionData.boardingAlighting.netFlow > 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {regionData.boardingAlighting.netFlow > 0 ? "+" : ""}
                        {regionData.boardingAlighting.netFlow}
                      </div>
                      <div className="text-sm text-gray-600">순 유입</div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-2">📊 지역 특성</h4>
                  <div className="text-sm space-y-1">
                    <div>
                      • 주요 교통 허브:{" "}
                      {selectedRegion === "강남구"
                        ? "강남역, 역삼역"
                        : selectedRegion === "마포구"
                        ? "홍대입구역, 합정역"
                        : "주요역 2-3개"}
                    </div>
                    <div>
                      • 주요 시설:{" "}
                      {selectedRegion === "강남구"
                        ? "업무지구, 상업시설"
                        : selectedRegion === "마포구"
                        ? "대학가, 문화시설"
                        : "복합시설"}
                    </div>
                    <div>
                      • 교통 특성:{" "}
                      {selectedRegion === "강남구"
                        ? "출퇴근 집중형"
                        : selectedRegion === "마포구"
                        ? "문화·여가형"
                        : "복합형"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <CardDescription>
              {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터 (최종
              업데이트: 2024-01-30 14:30)
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                시간대별 승하차 패턴
              </CardTitle>
              <CardDescription>
                {dayType === 'weekday' ? '평일' : '주말'} 24시간 승차/하차 변화 추이
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant={dayType === 'weekday' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDayType('weekday')}
              >
                평일
              </Button>
              <Button
                variant={dayType === 'weekend' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDayType('weekend')}
              >
                주말
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-[400px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">교통 데이터 로딩 중...</p>
              </div>
            </div>
          ) : apiError ? (
            <div className="flex items-center justify-center h-[400px]">
              <div className="text-center text-red-600">
                <p className="font-medium">데이터 로드 실패</p>
                <p className="text-sm">{apiError}</p>
                <p className="text-xs text-gray-500 mt-2">기본 데이터로 표시됩니다</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={getHourlyPatternData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="boarding"
                stackId="1"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.6}
                name="승차"
              />
              <Area
                type="monotone"
                dataKey="alighting"
                stackId="2"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.6}
                name="하차"
              />
              </AreaChart>
            </ResponsiveContainer>
          )}
          <CardDescription>
            {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터 (최종
            업데이트: 2024-01-30 14:30)
            {apiRegionData && <span className="ml-2 text-green-600">• API 연동</span>}
          </CardDescription>
        </CardContent>
      </Card>

      {/* 지역별 교통량 비교 차트 추가 */}
    </div>
  );
}

// Demand Content Component
function DemandContent({
  selectedModel,
  setSelectedModel,
  selectedMonth,
  selectedRegion,
}: {
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  selectedMonth: string;
  selectedRegion: string;
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>MST-GCN 모델 선택</CardTitle>
            <CardDescription>상황별 최적 예측 모델</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="교통취약지">교통취약지 모델</SelectItem>
                  <SelectItem value="출퇴근">출퇴근 모델</SelectItem>
                  <SelectItem value="관광형">관광형 모델</SelectItem>
                </SelectContent>
              </Select>
              {mstGcnModels.map((model) => (
                <div
                  key={model.model}
                  className={`p-4 border rounded-lg ${
                    selectedModel === model.model
                      ? "border-blue-500 bg-blue-50"
                      : ""
                  }`}
                >
                  <h4 className="font-medium">{model.model} 모델</h4>
                </div>
              ))}
            </div>
            <CardDescription>
              {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터 (최종
              업데이트: 2024-01-30 14:30)
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>수요 예측 지도</CardTitle>
            <CardDescription>
              DRT 수요 예측 결과 시각화 (선택된 모델: {selectedModel})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] border rounded-lg overflow-hidden relative z-0">
              <SimpleMap
                className="w-full h-full"
                mapStyle="minimal"
                showClusters={false}
                showHeatmap={false}
                showDistricts={true}
                height="400px"
              />
            </div>
            <CardDescription className="mt-4">
              {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터 (최종
              업데이트: 2024-01-30 14:30)
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>모델별 특성 분석</CardTitle>
          <CardDescription>선택된 모델의 주요 지표 및 특성</CardDescription>
        </CardHeader>
        <CardContent>
          {selectedModel === "교통취약지" && (
            <div className="space-y-6">
              <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border">
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  🏘️{" "}
                  <span>
                    {selectedRegion === "전체" ? "서울시" : selectedRegion}{" "}
                    취약지역 진단
                  </span>
                </h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🚌❌</span>
                      <div>
                        <h5 className="font-medium">교통 접근성 부족도</h5>
                        <p className="text-sm text-muted-foreground">
                          이 지역 교통이 얼마나 불편한가요?
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-600">73점</div>
                      <Badge variant="destructive">높음</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">👴👵♿</span>
                      <div>
                        <h5 className="font-medium">취약계층 이용 필요도</h5>
                        <p className="text-sm text-muted-foreground">
                          고령자, 장애인 등이 얼마나 필요로 하나요?
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-yellow-600">
                        68점
                      </div>
                      <Badge variant="secondary">보통</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🚶‍♂️💸</span>
                      <div>
                        <h5 className="font-medium">이동 어려움 지수</h5>
                        <p className="text-sm text-muted-foreground">
                          여기서 다른 곳 가기 얼마나 힘든가요?
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-600">82점</div>
                      <Badge variant="destructive">매우 어려움</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">📊</span>
                      <div>
                        <h5 className="font-medium">종합 취약 점수</h5>
                        <p className="text-sm text-muted-foreground">
                          전체적으로 이 지역이 얼마나 취약한가요?
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-blue-600">
                        75점
                      </div>
                      <div className="text-sm">⭐⭐⭐⭐☆</div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-100 rounded-lg">
                  <h5 className="font-medium mb-3">🕐 취약 시간대 분석</h5>
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div className="text-center p-2 bg-white rounded">
                      <div className="font-medium">의료 시간</div>
                      <div className="text-blue-600">09-11시</div>
                      <div className="text-xs text-muted-foreground">
                        가중치 1.5
                      </div>
                    </div>
                    <div className="text-center p-2 bg-white rounded">
                      <div className="font-medium">복지 시간</div>
                      <div className="text-green-600">14-16시</div>
                      <div className="text-xs text-muted-foreground">
                        가중치 1.3
                      </div>
                    </div>
                    <div className="text-center p-2 bg-white rounded">
                      <div className="font-medium">저녁 시간</div>
                      <div className="text-orange-600">18-20시</div>
                      <div className="text-xs text-muted-foreground">
                        가중치 1.2
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-green-100 rounded-lg text-center">
                  <span className="text-green-800 font-medium">
                    💡 결론: DRT 도입 우선지역입니다!
                  </span>
                </div>
              </div>
            </div>
          )}

          {selectedModel === "출퇴근" && (
            <div className="space-y-6">
              <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border">
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  🏢{" "}
                  <span>
                    {selectedRegion === "전체" ? "서울시" : selectedRegion}{" "}
                    출퇴근 패턴 분석
                  </span>
                </h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">📈</span>
                      <div>
                        <h5 className="font-medium">출퇴근 집중도</h5>
                        <p className="text-sm text-muted-foreground">
                          특정 시간에 사람들이 얼마나 몰리나요?
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-600">89점</div>
                      <Badge variant="destructive">매우 집중</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">⏰</span>
                      <div>
                        <h5 className="font-medium">피크시간 수요율</h5>
                        <p className="text-sm text-muted-foreground">
                          하루 중 가장 바쁜 시간 비중
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-600">94점</div>
                      <Badge variant="destructive">극심</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🚌</span>
                      <div>
                        <h5 className="font-medium">노선 활용도</h5>
                        <p className="text-sm text-muted-foreground">
                          기존 버스노선이 얼마나 잘 쓰이고 있나요?
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-yellow-600">
                        76점
                      </div>
                      <Badge variant="secondary">보통</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🏢</span>
                      <div>
                        <h5 className="font-medium">직장가 중요도</h5>
                        <p className="text-sm text-muted-foreground">
                          회사, 상업지구 밀집도
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-orange-600">
                        85점
                      </div>
                      <Badge variant="outline">높음</Badge>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-orange-100 rounded-lg">
                  <h5 className="font-medium mb-3">📊 출퇴근 시간대별 수요</h5>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart
                      data={[
                        {
                          time: "07-09시",
                          demand: 95,
                          type: "출근",
                          color: "#ef4444",
                        },
                        {
                          time: "09-12시",
                          demand: 45,
                          type: "일반",
                          color: "#94a3b8",
                        },
                        {
                          time: "12-14시",
                          demand: 60,
                          type: "점심",
                          color: "#f59e0b",
                        },
                        {
                          time: "17-19시",
                          demand: 92,
                          type: "퇴근",
                          color: "#ef4444",
                        },
                        {
                          time: "19-22시",
                          demand: 35,
                          type: "일반",
                          color: "#94a3b8",
                        },
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="demand" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 p-3 bg-orange-100 rounded-lg text-center">
                  <span className="text-orange-800 font-medium">
                    💡 결론: 출퇴근 전용 DRT 필요!
                  </span>
                </div>
              </div>
            </div>
          )}

          {selectedModel === "관광형" && (
            <div className="space-y-6">
              <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border">
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  🗽{" "}
                  <span>
                    {selectedRegion === "전체" ? "서울시" : selectedRegion}{" "}
                    관광지 수요 분석
                  </span>
                </h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🎯</span>
                      <div>
                        <h5 className="font-medium">관광객 집중도</h5>
                        <p className="text-sm text-muted-foreground">
                          관광객들이 특정 장소에 얼마나 몰리나요?
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-yellow-600">
                        67점
                      </div>
                      <Badge variant="secondary">보통</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">👥</span>
                      <div>
                        <h5 className="font-medium">관광 수요 비중</h5>
                        <p className="text-sm text-muted-foreground">
                          전체 이용객 중 관광객 비율
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-yellow-600">
                        71점
                      </div>
                      <Badge variant="secondary">보통</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🔗</span>
                      <div>
                        <h5 className="font-medium">관광코스 연결도</h5>
                        <p className="text-sm text-muted-foreground">
                          관광지들이 얼마나 잘 연결되어 있나요?
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">
                        58점
                      </div>
                      <Badge variant="outline">개선여지</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🏛️</span>
                      <div>
                        <h5 className="font-medium">관광명소 밀집도</h5>
                        <p className="text-sm text-muted-foreground">
                          주요 관광지 분포
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-600">88점</div>
                      <Badge variant="destructive">매우 높음</Badge>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-green-100 rounded-lg">
                  <h5 className="font-medium mb-3">🏛️ 주요 관광명소 분포</h5>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span>관광특구:</span>
                        <div className="flex items-center gap-1">
                          <span className="font-medium">1.0</span>
                          <span>⭐⭐⭐⭐⭐</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>고궁·문화유산:</span>
                        <div className="flex items-center gap-1">
                          <span className="font-medium">0.9</span>
                          <span>⭐⭐⭐⭐☆</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span>발달상권:</span>
                        <div className="flex items-center gap-1">
                          <span className="font-medium">0.8</span>
                          <span>⭐⭐⭐⭐☆</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>공원:</span>
                        <div className="flex items-center gap-1">
                          <span className="font-medium">0.7</span>
                          <span>⭐⭐⭐☆☆</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-100 rounded-lg">
                  <h5 className="font-medium mb-3">👥 방문객 구성 분석</h5>
                  <ResponsiveContainer width="100%" height={150}>
                    <BarChart
                      data={[
                        {
                          category: "관광객",
                          percentage: 71,
                          color: "#3b82f6",
                        },
                        {
                          category: "지역민",
                          percentage: 29,
                          color: "#94a3b8",
                        },
                      ]}
                      layout="horizontal"
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="category" type="category" width={60} />
                      <Tooltip />
                      <Bar dataKey="percentage" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 p-3 bg-green-100 rounded-lg text-center">
                  <span className="text-green-800 font-medium">
                    💡 결론: 관광지 연결 DRT 노선 추천!
                  </span>
                </div>
              </div>
            </div>
          )}
          <CardDescription>
            {monthNames[Number.parseInt(selectedMonth) - 1]} 데이터 (최종
            업데이트: 2024-01-30 14:30)
          </CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}
