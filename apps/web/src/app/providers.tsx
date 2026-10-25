// 앱 전역 Provider. TanStack Query 클라이언트, 목 모드 관문(MockGate), 토스트를 묶는다.
// 재시도는 네트워크·알 수 없는 오류만 1회 — 서버가 거절한 4xx(이름 중복 등)는 다시 보내도 같아서 바로 오류로 확정한다.

'use client';

import { isDataError } from '@eonjedwae/data';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { ToastProvider } from '@/components/ui/toast';
import { MockGate } from '@/mocks/mock-gate';

const MAX_RETRIES = 1;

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
        <MockGate>{children}</MockGate>
      </ToastProvider>
    </QueryClientProvider>
  );
}
