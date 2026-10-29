// ③ 공유 화면. 모임 링크를 보여 주고, 폰은 Web Share로 카톡 등을 바로 열고 PC는 클립보드에 복사한다.
// 보조 버튼 "나도 시간 입력하기"로 만든 사람도 바로 참여하게 한다.
// 공유 링크에는 언어를 넣지 않아 받는 사람마다 자기 언어로 열린다. "나도 입력하기"는 지금 언어 그대로 이어 간다.

'use client';

import Link from 'next/link';
import { useEffect, useSyncExternalStore } from 'react';
import { BottomBar, PrimaryButton } from '@/components/ui/bottom-bar';
import { NewEventLink, StatusMessage } from '@/components/ui/status-message';
import { useToast } from '@/components/ui/toast';
import { track } from '@/lib/analytics';
import { useLocalePath, useMessages } from '@/lib/i18n/i18n-provider';
import { eventPath, shareEventPath } from '@/lib/i18n/paths';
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
  const { common, share: text } = useMessages();
  const localePath = useLocalePath();
  const url = `${useOrigin()}${shareEventPath(slug)}`;
  const title = query.data?.title;

  useEffect(() => {
    track('create_step_viewed', { step: 'share' });
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast.show(text.copied);
    } catch {
      toast.show(text.copyFailed);
    }
    track('share_clicked', { event_slug: slug, method: 'copy' });
  }

  async function share() {
    if (typeof navigator.share !== 'function') return copy();
    track('share_clicked', { event_slug: slug, method: 'web_share' });
    try {
      await navigator.share({
        title: text.shareTitle(title),
        text: text.shareText,
        url,
      });
    } catch (error) {
      if (!isAbort(error)) await copy();
    }
  }

  if (query.data === null) {
    return <StatusMessage title={common.eventGone} action={<NewEventLink />} />;
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 pt-10">
      <header className="flex flex-col gap-1.5">
        <p className="text-sm font-semibold text-accent">{text.created}</p>
        <h1 className="text-[22px] font-bold tracking-tight">{text.heading}</h1>
        <p className="text-[15px] text-muted">{text.body(title)}</p>
      </header>
      <input
        readOnly
        value={url}
        aria-label={text.linkLabel}
        onFocus={(event) => event.target.select()}
        className="h-13 rounded-xl border border-line bg-surface px-3 text-[15px] tabular-nums"
      />
      <BottomBar>
        <Link
          href={localePath(eventPath(slug))}
          className="flex h-13 flex-1 items-center justify-center rounded-xl border border-line bg-surface px-3 text-base font-semibold"
        >
          {text.joinToo}
        </Link>
        <PrimaryButton onClick={share}>{text.share}</PrimaryButton>
      </BottomBar>
    </main>
  );
}
