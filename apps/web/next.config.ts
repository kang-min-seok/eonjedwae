// Next.js 설정. Cache Components·Partial Prefetching을 켜고 CSS를 Tailwind v4 Turbopack 로더로 처리한다.
// create-next-app 16.4.2 템플릿 기본값 그대로다 — 다받아와 같은 구성이라 운영 경험을 그대로 쓸 수 있다.

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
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
