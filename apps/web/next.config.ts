// Next.js 설정. Cache Components·Partial Prefetching을 켜고 CSS를 Tailwind v4 Turbopack 로더로 처리한다.
// create-next-app 16.4.2 템플릿 기본값에, 목 모드 플래그를 항상 빌드 상수로 박는 env 설정과 PostHog 리버스 프록시를 더했다.

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 값이 없으면 Turbopack이 process.env 조회를 런타임에 남겨 `=== 'enabled'` 분기를 못 지운다.
  // 빈 문자열로라도 정의해 두면 상수로 접혀 프로덕션 번들에서 목 코드(MSW·시드) 청크가 빠진다.
  env: { NEXT_PUBLIC_API_MOCKING: process.env.NEXT_PUBLIC_API_MOCKING ?? '' },
  // PostHog(US) 요청을 같은 출처 /ingest로 받아 넘긴다. static을 먼저 둬야 아래 규칙에 먹히지 않는다
  async rewrites() {
    return [
      {
        source: '/ingest/static/:path*',
        destination: 'https://us-assets.i.posthog.com/static/:path*',
      },
      { source: '/ingest/:path*', destination: 'https://us.i.posthog.com/:path*' },
    ];
  },
  // PostHog API 경로는 끝 슬래시가 붙어 오는데, 리다이렉트하면 POST 본문이 사라진다
  skipTrailingSlashRedirect: true,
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
