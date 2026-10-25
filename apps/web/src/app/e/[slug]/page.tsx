// ④ ⑤ ⑥ 모임 페이지. 서버에서 없는 모임이면 not-found로 보내고, 화면 상태는 클라이언트 EventScreen이 정한다.
// params는 요청 때 정해지는 값이라 Cache Components 규칙대로 Suspense 안에서 읽는다.

import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EventScreen } from '@/components/event/event-screen';
import { LoadingMessage } from '@/components/ui/status-message';
import { lookupEvent } from '@/lib/server-data';

type Params = PageProps<'/e/[slug]'>['params'];

async function EventContent({ params }: { params: Params }) {
  const { slug } = await params;
  if ((await lookupEvent(slug)).kind === 'missing') notFound();
  return <EventScreen slug={slug} />;
}

export default function EventPage({ params }: PageProps<'/e/[slug]'>) {
  return (
    <Suspense fallback={<LoadingMessage />}>
      <EventContent params={params} />
    </Suspense>
  );
}
