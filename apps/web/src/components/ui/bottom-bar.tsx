// 화면 아래 고정 버튼 영역. iOS 홈 인디케이터(safe-area)만큼 띄우고, 본문이 가려지지 않게 같은 높이의 자리를 남긴다.
// 화면마다 주 버튼 하나를 같은 위치에 두기 위한 공통 틀이다.

import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function BottomBar({ children }: { children: ReactNode }) {
  return (
    <>
      <div aria-hidden className="h-[calc(84px+env(safe-area-inset-bottom))] shrink-0" />
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto flex max-w-3xl gap-2">{children}</div>
      </div>
    </>
  );
}

export function PrimaryButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="h-13 flex-1 rounded-xl bg-accent px-4 text-base font-semibold text-accent-ink disabled:opacity-35"
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="h-13 flex-1 rounded-xl border border-line bg-surface px-4 text-base font-semibold disabled:opacity-35"
    >
      {children}
    </button>
  );
}
