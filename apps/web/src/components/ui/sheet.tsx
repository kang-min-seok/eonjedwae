// 화면 아래에서 올라오는 시트(대화상자). 닫기 버튼·Esc·바깥 탭으로 닫히고, 열 때 시트로 포커스를 옮겼다가 닫으면 되돌린다.
// 히트맵 명단, 의견 보내기, 가져오기 확인이 같은 틀을 쓴다.

'use client';

import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { useMessages } from '@/lib/i18n/i18n-provider';

interface SheetProps {
  title: ReactNode;
  onClose(): void;
  children: ReactNode;
}

export function Sheet({ title, onClose, children }: SheetProps) {
  const { common } = useMessages();
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const latestOnClose = useRef(onClose);

  useEffect(() => {
    latestOnClose.current = onClose;
  });

  // 열 때 한 번만 포커스를 옮긴다. onClose는 렌더마다 새 함수라 의존성에 넣으면 입력할 때마다 포커스가 입력칸에서 빠진다
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panel.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') latestOnClose.current();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previous?.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-30 flex items-end">
      <button
        type="button"
        aria-label={common.close}
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-scrim"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative w-full rounded-t-2xl border-t border-line bg-surface px-4 pt-4 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_var(--color-scrim)] outline-none"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <strong id={titleId} className="text-base tabular-nums">
              {title}
            </strong>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-line-soft px-3 py-1.5 text-sm"
            >
              {common.close}
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
