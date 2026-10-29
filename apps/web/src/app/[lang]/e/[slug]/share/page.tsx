// ③ 공유 페이지. 서버에서 없는 모임이면 not-found로 보내고, 있으면 읽은 모임을 클라이언트 캐시에 심고 공유 패널을 그린다.
// 만든 사람이 이 주소를 그대로 붙여 넣어도 모임 페이지와 같은 미리보기가 나오게 하고, 검색에는 올리지 않는다(eventMetadata).
// params는 요청 때 정해지는 값이라 Cache Components 규칙대로 Suspense 안에서 읽는다.

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EventHydration } from '@/components/event/event-hydration';
import { SharePanel } from '@/components/share/share-panel';
import { LoadingMessage } from '@/components/ui/status-message';
import { eventMetadata } from '@/lib/event-metadata';
import { cacheableEvent, lookupEvent } from '@/lib/server-data';

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/e/[slug]/share'>): Promise<Metadata> {
  return eventMetadata((await params).slug);
}

async function ShareContent({ params }: { params: PageProps<'/[lang]/e/[slug]/share'>['params'] }) {
  const { slug } = await params;
  const lookup = await lookupEvent(slug);
  if (lookup.kind === 'missing') notFound();
  return (
    <EventHydration event={cacheableEvent(lookup)}>
      <SharePanel slug={slug} />
    </EventHydration>
  );
}

export default function SharePage({ params }: PageProps<'/[lang]/e/[slug]/share'>) {
  return (
    <Suspense fallback={<LoadingMessage />}>
      <ShareContent params={params} />
    </Suspense>
  );
}
