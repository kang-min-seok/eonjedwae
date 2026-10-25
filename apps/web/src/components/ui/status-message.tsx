// 화면 전체 안내 상태(없는 모임, 만료, 불러오기 실패, 로딩). 제목·설명과 행동 버튼 하나를 가운데 둔다.
// 상태마다 화면을 따로 만들지 않고 문구만 바꿔 같은 틀로 보여 준다.

import Link from 'next/link';
import type { ReactNode } from 'react';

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
  return (
    <Link
      href="/"
      className="flex h-13 items-center justify-center rounded-xl bg-accent px-4 font-semibold text-accent-ink"
    >
      새 모임 만들기
    </Link>
  );
}

/** Suspense·조회 대기 중 화면. 정적 껍데기가 비지 않도록 문구 한 줄을 둔다. */
export function LoadingMessage({ text = '불러오는 중…' }: { text?: string }) {
  return (
    <main
      aria-busy="true"
      className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-16 text-[15px] text-muted"
    >
      {text}
    </main>
  );
}
