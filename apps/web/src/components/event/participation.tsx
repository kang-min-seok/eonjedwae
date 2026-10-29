// ⑤ ⑥ 참여 중 화면. 내 칸의 로컬 상태(칠하는 중에는 서버 값으로 덮지 않음)와 자동 저장, 날짜 페이지를 들고 두 패널에 내려 준다.
// 폰은 "내 시간 / 모두의 시간" 탭으로, 768px 이상은 좌우로 나란히 보여 준다. 다른 기기가 응답을 가져가면 이름 입력으로 돌려보낸다.

'use client';

import { findBestTimes, sortedCodes } from '@eonjedwae/core';
import type { EventDetail, ResponseCredential } from '@eonjedwae/data';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { EventTabs } from '@/components/event/event-tabs';
import type { EventTab } from '@/components/event/event-tabs';
import { MyTime } from '@/components/event/my-time';
import { Results } from '@/components/event/results';
import { useGridPaging } from '@/components/event/use-grid-paging';
import { useSlotSaver } from '@/components/event/use-slot-saver';
import { BottomBar, PrimaryButton, SecondaryButton } from '@/components/ui/bottom-bar';
import { SaveIndicator } from '@/components/ui/save-indicator';
import { useToast } from '@/components/ui/toast';
import { track } from '@/lib/analytics';
import { useMessages } from '@/lib/i18n/i18n-provider';
import { setCredential } from '@/lib/local-response';
import { useEventQuery } from '@/lib/queries';
import { useIsWide } from '@/lib/use-is-wide';

const LONG_TOAST_MS = 4000;
/** 폰 탭 막대 높이. 그리드 고정 띠는 이 아래에 붙는다 */
const TAB_BAR_PX = 52;
const tabBarHeight = `calc(env(safe-area-inset-top) + ${TAB_BAR_PX}px)`;
const bandBelowTabs = { '--band-top': tabBarHeight } as CSSProperties;

interface ParticipationProps {
  event: EventDetail;
  credential: ResponseCredential;
}

export function Participation({ event, credential }: ParticipationProps) {
  const toast = useToast();
  const messages = useMessages();
  const isWide = useIsWide();
  const { refetch } = useEventQuery(event.slug);
  const me = event.respondents.find((respondent) => respondent.id === credential.responseId);
  const [mySlots, setMySlots] = useState<ReadonlySet<number>>(() => new Set(me?.slots ?? []));
  const [tab, setTab] = useState<EventTab>('mine');
  const paging = useGridPaging(event.dates);
  const resultViewed = useRef(false);
  const saver = useSlotSaver({
    slug: event.slug,
    credential,
    onBadToken: () => {
      toast.show(messages.event.badToken, LONG_TOAST_MS);
      setCredential(event.slug, null);
    },
  });

  /** 결과는 서버 응답 목록에 내 칸만 지금 칠하고 있는 값으로 바꿔 넣어 계산한다. */
  const people = useMemo(
    () =>
      event.respondents.map((respondent) =>
        respondent.id === credential.responseId
          ? { ...respondent, slots: sortedCodes(mySlots) }
          : respondent,
      ),
    [event.respondents, credential.responseId, mySlots],
  );
  const showResults = isWide || tab === 'all';

  useEffect(() => {
    if (!showResults || resultViewed.current) return;
    resultViewed.current = true;
    const range =
      event.mode === 'time' ? { startSlot: event.startSlot, endSlot: event.endSlot } : null;
    track('result_viewed', {
      event_slug: event.slug,
      respondent_count: people.length,
      has_full_overlap: findBestTimes({ dateCount: event.dates.length, range, people }).some(
        (best) => best.missingIds.length === 0 && people.length > 1,
      ),
    });
  }, [showResults, event, people]);

  function commit(next: Set<number>) {
    setMySlots(next);
    saver.schedule(sortedCodes(next));
  }

  function changeTab(next: EventTab) {
    setTab(next);
    window.scrollTo({ top: 0 });
    if (next === 'all') void refetch();
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 px-4 pt-5 pb-6">
      <header className="flex flex-col gap-0.5">
        <h1 className="text-[21px] font-bold tracking-tight text-balance">
          {messages.event.heading(event.title)}
        </h1>
        <p className="text-sm text-muted">{messages.event.joinedAs(me?.name ?? '')}</p>
      </header>
      {!isWide && (
        <div
          className="sticky top-0 z-20 flex items-end bg-bg pb-1"
          style={{ height: tabBarHeight }}
        >
          <EventTabs value={tab} onChange={changeTab} />
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-2" style={isWide ? undefined : bandBelowTabs}>
        {(isWide || tab === 'mine') && (
          <MyTime
            event={event}
            paging={paging}
            slots={mySlots}
            saveIndicator={<SaveIndicator status={saver.status} onRetry={saver.retry} />}
            onPreview={setMySlots}
            onCommit={commit}
          />
        )}
        {showResults && (
          <Results event={event} people={people} myId={credential.responseId} paging={paging} />
        )}
      </div>
      {!isWide && (
        <BottomBar>
          {tab === 'mine' ? (
            <PrimaryButton onClick={() => changeTab('all')}>
              {messages.event.showResults}
            </PrimaryButton>
          ) : (
            <SecondaryButton onClick={() => changeTab('mine')}>
              {messages.event.editMine}
            </SecondaryButton>
          )}
        </BottomBar>
      )}
    </main>
  );
}
