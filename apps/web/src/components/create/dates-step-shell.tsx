// ① 날짜 단계의 바깥 틀과 머리말(제목·안내문). 'use client'가 없어 서버에서도 그려진다.
// 홈 Suspense fallback과 CreateFlow 날짜 단계가 같이 써서, 첫 HTML에 머리말이 실리고 본문으로 바뀔 때 크기·위치가 그대로다.

import type { ReactNode } from 'react';

interface DatesStepShellProps {
  children: ReactNode;
  /** 본문(달력)을 아직 준비하는 중이면 true */
  busy?: boolean;
}

export function DatesStepShell({ children, busy = false }: DatesStepShellProps) {
  return (
    <main
      aria-busy={busy || undefined}
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 pt-6"
    >
      <header className="flex flex-col gap-1.5">
        <h1 className="text-[22px] font-bold tracking-tight">언제 중에 만날까요?</h1>
        <p className="text-[15px] text-muted">
          날짜를 누르거나 옆으로 쭉 끌어서 여러 날을 고르세요.
        </p>
      </header>
      {children}
    </main>
  );
}
