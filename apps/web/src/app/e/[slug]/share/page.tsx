// ③ 공유 페이지. 서버에서 없는 모임이면 not-found로 보내고, 있으면 공유 패널을 그린다.
// params는 요청 때 정해지는 값이라 Cache Components 규칙대로 Suspense 안에서 읽는다.

import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { SharePanel } from '@/components/share/share-panel';
import { LoadingMessage } from '@/components/ui/status-message';
import { lookupEvent } from '@/lib/server-data';

async function ShareContent({ params }: { params: PageProps<'/e/[slug]/share'>['params'] }) {
  const { slug } = await params;
  if ((await lookupEvent(slug)).kind === 'missing') notFound();
  return <SharePanel slug={slug} />;
}

export default function SharePage({ params }: PageProps<'/e/[slug]/share'>) {
  return (
    <Suspense fallback={<LoadingMessage />}>
      <ShareContent params={params} />
    </Suspense>
  );
}
