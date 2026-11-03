// 결과 화면의 "모임 만들기" 입구. 링크로 들어온 사람이 자기 모임을 만들게 이어 주는 바이럴 고리다.
// 이 화면의 주 목적은 결과 확인이라 강조 버튼 대신 테두리 버튼으로 둔다.

'use client';

import Link from 'next/link';
import { track } from '@/lib/analytics';
import { useLocalePath, useMessages } from '@/lib/i18n/i18n-provider';

export function CreateOwnEvent({ eventSlug }: { eventSlug: string }) {
  const { createOwn } = useMessages();
  const localePath = useLocalePath();

  return (
    <section className="flex flex-col items-center gap-2 rounded-xl border border-line bg-surface px-4 py-4 text-center">
      <p className="text-[15px] text-muted">{createOwn.prompt}</p>
      <Link
        href={localePath('/')}
        onClick={() => track('create_cta_clicked', { event_slug: eventSlug })}
        className="flex h-11 w-full items-center justify-center rounded-xl border border-accent px-4 font-semibold text-accent"
      >
        {createOwn.link}
      </Link>
    </section>
  );
}
