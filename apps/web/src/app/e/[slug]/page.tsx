// ④ ⑤ ⑥ 모임 페이지. 링크 미리보기용 메타데이터("OO · 언제 돼요?", 응답자 수)를 만들고, 없는 모임이면 not-found로 보낸다.
// 화면 상태는 클라이언트 EventScreen이 정한다. params는 요청 때 정해지는 값이라 Cache Components 규칙대로 Suspense 안에서 읽는다.

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EventScreen } from '@/components/event/event-screen';
import { LoadingMessage } from '@/components/ui/status-message';
import { lookupEvent } from '@/lib/server-data';

type Params = PageProps<'/e/[slug]'>['params'];

const QUESTION = '언제 돼요?';

function describe(respondentCount: number): string {
  return respondentCount
    ? `지금 ${respondentCount}명 응답했어요. 되는 시간을 칠해 주세요.`
    : '되는 시간을 칠해 주세요. 가입 없이 이름만 넣으면 돼요.';
}

export async function generateMetadata({ params }: PageProps<'/e/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const lookup = await lookupEvent(slug);
  if (lookup.kind === 'missing') notFound();
  if (lookup.kind === 'unknown') return { title: QUESTION, description: describe(0) };
  const title = `${lookup.event.title} · ${QUESTION}`;
  const description = describe(lookup.event.respondents.length);
  return {
    title,
    description,
    openGraph: { title, description, type: 'website', locale: 'ko_KR' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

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
