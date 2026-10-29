// 앱 전역 Provider. TanStack Query 클라이언트, 토스트, 목 모드 배지(MockBadge)를 묶는다.
// 목 배지는 목 모드에서만 동적 import해, 프로덕션 번들에 목 코드(시드·MSW)가 들어가지 않게 한다.
// isDataError는 errors 하위 경로로 불러온다 — 패키지 진입점은 supabase-js까지 끌고 와 모든 페이지 첫 로드에 실린다.

'use client';

import { isDataError } from '@eonjedwae/data/errors';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { ToastProvider } from '@/components/ui/toast';

const MAX_RETRIES = 1;

/** 목 모드에서만 배지를 불러온다. env 비교가 빌드 상수로 접혀(next.config env) 프로덕션에는 목 청크가 생기지 않는다. */
function MockBadgeSlot() {
  const [Badge, setBadge] = useState<ComponentType | null>(null);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_API_MOCKING !== 'enabled') return;
    void import('@/mocks/mock-badge').then((module) => setBadge(() => module.MockBadge));
  }, []);
  return Badge ? <Badge /> : null;
}

/** 재시도는 네트워크·알 수 없는 오류만 — 서버가 거절한 4xx(이름 중복 등)는 다시 보내도 같다. */
function isRetryableError(error: unknown): boolean {
  return !isDataError(error) || error.code === 'NETWORK' || error.code === 'UNKNOWN';
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => isRetryableError(error) && failureCount < MAX_RETRIES,
      },
      mutations: { retry: false },
    },
  });
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        {children}
        <MockBadgeSlot />
      </ToastProvider>
    </QueryClientProvider>
  );
}
