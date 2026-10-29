// 화면 전체 안내 상태(없는 모임, 만료, 불러오기 실패, 로딩). 제목·설명과 행동 버튼 하나를 가운데 둔다.
// 상태마다 화면을 따로 만들지 않고 문구만 바꿔 같은 틀로 보여 준다.
// 서버 페이지(Suspense fallback·not-found)에서도 쓰지만 언어 컨텍스트를 읽어야 해서 클라이언트 컴포넌트로 둔다.

'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useLocalePath, useMessages } from '@/lib/i18n/i18n-provider';

interface StatusMessageProps {
  title: string;
  body?: ReactNode;
  action?: ReactNode;
}

export function StatusMessage({ title, body, action }: StatusMessageProps) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <h1 className="text-xl font-bold text-balance">{title}</h1>
      {body && <p className="text-[15px] leading-relaxed text-muted">{body}</p>}
      {action && <div className="mt-3 flex w-full flex-col gap-2">{action}</div>}
    </main>
  );
}

export function NewEventLink() {
  const { common } = useMessages();
  const localePath = useLocalePath();
  return (
    <Link
      href={localePath('/')}
      className="flex h-13 items-center justify-center rounded-xl bg-accent px-4 font-semibold text-accent-ink"
    >
      {common.newEvent}
    </Link>
  );
}

/** Suspense·조회 대기 중 화면. 정적 껍데기가 비지 않도록 문구 한 줄을 둔다. */
export function LoadingMessage({ text }: { text?: string }) {
  const { common } = useMessages();
  return (
    <main
      aria-busy="true"
      className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-16 text-[15px] text-muted"
    >
      {text ?? common.loading}
    </main>
  );
}
