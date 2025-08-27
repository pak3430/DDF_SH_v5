import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 성능 최적화
  compress: true, // gzip 압축 활성화
  poweredByHeader: false, // "X-Powered-By: Next.js" 헤더 제거 (보안)
  
  // 이미지 최적화
  images: {
    formats: ['image/webp', 'image/avif'], // 최신 이미지 포맷 지원
    minimumCacheTTL: 31536000, // 이미지 캐시 1년 (성능 향상)
  },
  
  // 실험적 기능
  experimental: {
    turbo: {
      // Turbo 모드 최적화 (개발 서버 가속)
    }
  }
};

export default nextConfig;
