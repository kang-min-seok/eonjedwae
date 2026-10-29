// ④ ⑤ ⑥ 모임 페이지. 링크 미리보기용 메타데이터("OO · 언제 돼요?", 응답자 수 — 페이지 언어)를 만들고, 없는 모임이면 not-found로 보낸다.
// 화면 상태는 클라이언트 EventScreen이 정하고, 서버에서 읽은 모임은 클라이언트 캐시에 심어 브라우저가 다시 읽지 않게 한다. params는 요청 때 정해지는 값이라 Cache Components 규칙대로 Suspense 안에서 읽는다.

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EventHydration } from '@/components/event/event-hydration';
import { EventScreen } from '@/components/event/event-screen';
import { LoadingMessage } from '@/components/ui/status-message';
import { eventMetadata } from '@/lib/event-metadata';
import { cacheableEvent, lookupEvent } from '@/lib/server-data';

type Params = PageProps<'/[lang]/e/[slug]'>['params'];

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/e/[slug]'>): Promise<Metadata> {
  return eventMetadata((await params).slug);
}

async function EventContent({ params }: { params: Params }) {
  const { slug } = await params;
  const lookup = await lookupEvent(slug);
  if (lookup.kind === 'missing') notFound();
  return (
    <EventHydration event={cacheableEvent(lookup)}>
      <EventScreen slug={slug} />
    </EventHydration>
  );
}

export default function EventPage({ params }: PageProps<'/[lang]/e/[slug]'>) {
  return (
    <Suspense fallback={<LoadingMessage />}>
      <EventContent params={params} />
    </Suspense>
  );
}
