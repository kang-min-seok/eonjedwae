// Next.js 설정. Cache Components·Partial Prefetching을 켜고 CSS를 Tailwind v4 Turbopack 로더로 처리한다.
// create-next-app 16.4.2 템플릿 기본값에, 목 모드 플래그를 항상 빌드 상수로 박는 env 설정만 더했다.

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 값이 없으면 Turbopack이 process.env 조회를 런타임에 남겨 `=== 'enabled'` 분기를 못 지운다.
  // 빈 문자열로라도 정의해 두면 상수로 접혀 프로덕션 번들에서 목 코드(MSW·시드) 청크가 빠진다.
  env: { NEXT_PUBLIC_API_MOCKING: process.env.NEXT_PUBLIC_API_MOCKING ?? '' },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
