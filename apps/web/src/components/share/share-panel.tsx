// ③ 공유 화면. 모임 링크를 보여 주고, 폰은 Web Share로 카톡 등을 바로 열고 PC는 클립보드에 복사한다.
// 보조 버튼 "나도 시간 입력하기"로 만든 사람도 바로 참여하게 한다.

'use client';

import Link from 'next/link';
import { useEffect, useSyncExternalStore } from 'react';
import { BottomBar, PrimaryButton } from '@/components/ui/bottom-bar';
import { NewEventLink, StatusMessage } from '@/components/ui/status-message';
import { useToast } from '@/components/ui/toast';
import { track } from '@/lib/analytics';
import { useEventQuery } from '@/lib/queries';

function subscribeNothing() {
  return () => {};
}

function useOrigin(): string {
  return useSyncExternalStore(
    subscribeNothing,
    () => window.location.origin,
    () => '',
  );
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function SharePanel({ slug }: { slug: string }) {
  const toast = useToast();
  const query = useEventQuery(slug);
  const url = `${useOrigin()}/e/${slug}`;
  const title = query.data?.title;

  useEffect(() => {
    track('create_step_viewed', { step: 'share' });
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast.show('복사했어요. 단톡방에 붙여 넣으세요.');
    } catch {
      toast.show('복사하지 못했어요. 위 링크를 길게 눌러 복사해 주세요.');
    }
    track('share_clicked', { event_slug: slug, method: 'copy' });
  }

  async function share() {
    if (typeof navigator.share !== 'function') return copy();
    track('share_clicked', { event_slug: slug, method: 'web_share' });
    try {
      await navigator.share({
        title: title ? `${title} · 언제 돼요?` : '언제 돼요?',
        text: '되는 시간을 꾹 눌러 칠해 주세요.',
        url,
      });
    } catch (error) {
      if (!isAbort(error)) await copy();
    }
  }

  if (query.data === null) {
    return <StatusMessage title="없거나 기간이 끝난 모임이에요" action={<NewEventLink />} />;
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 pt-10">
      <header className="flex flex-col gap-1.5">
        <p className="text-sm font-semibold text-accent">모임 링크가 생겼어요</p>
        <h1 className="text-[22px] font-bold tracking-tight">이 링크를 단톡방에 보내세요</h1>
        <p className="text-[15px] text-muted">
          {title ? `"${title}"에 ` : ''}들어온 사람이 이름만 넣고 되는 시간을 칠해요.
        </p>
      </header>
      <input
        readOnly
        value={url}
        aria-label="모임 링크"
        onFocus={(event) => event.target.select()}
        className="h-13 rounded-xl border border-line bg-surface px-3 text-[15px] tabular-nums"
      />
      <BottomBar>
        <Link
          href={`/e/${slug}`}
          className="flex h-13 flex-1 items-center justify-center rounded-xl border border-line bg-surface px-3 text-base font-semibold"
        >
          나도 시간 입력하기
        </Link>
        <PrimaryButton onClick={share}>공유하기</PrimaryButton>
      </BottomBar>
    </main>
  );
}
