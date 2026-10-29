// 서버에서 읽은 모임을 클라이언트 TanStack Query 캐시(['event', slug])에 심는 서버 컴포넌트.
// 첫 진입에서 브라우저가 같은 모임을 다시 읽는 왕복을 없앤다. HydrationBoundary는 캐시보다 새 데이터만 덮어써,
// 다른 화면에서 이미 캐시가 있어도 서버가 방금 읽은 값으로 맞춰진다. 심을 모임이 없으면(undefined: 읽기 실패·목 모드) 클라이언트 조회에 맡긴다.

import type { EventDetail } from '@eonjedwae/data';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { eventKeys } from '@/lib/event-keys';

interface EventHydrationProps {
  event: EventDetail | undefined;
  children: ReactNode;
}

export function EventHydration({ event, children }: EventHydrationProps) {
  if (!event) return children;
  // 요청마다 새로 만든다 — 서버에서 클라이언트를 공유하면 다른 요청의 모임이 섞인다
  const queryClient = new QueryClient();
  queryClient.setQueryData(eventKeys.detail(event.slug), event);
  return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>;
}
