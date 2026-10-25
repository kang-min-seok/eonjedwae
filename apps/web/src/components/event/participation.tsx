// ⑤ ⑥ 참여 중 화면. 내 칸의 로컬 상태(칠하는 중에는 서버 값으로 덮지 않음)와 자동 저장, 날짜 페이지를 들고 패널들에 내려 준다.
// 다른 기기가 응답을 가져가면(BAD_TOKEN) 이 기기의 권한을 지우고 이름 입력 화면으로 돌려보낸다.

'use client';

import { sortedCodes } from '@eonjedwae/core';
import type { EventDetail, ResponseCredential } from '@eonjedwae/data';
import { useState } from 'react';
import { MyTime } from '@/components/event/my-time';
import { useGridPaging } from '@/components/event/use-grid-paging';
import { useSlotSaver } from '@/components/event/use-slot-saver';
import { SaveIndicator } from '@/components/ui/save-indicator';
import { useToast } from '@/components/ui/toast';
import { setCredential } from '@/lib/local-response';

const LONG_TOAST_MS = 4000;

interface ParticipationProps {
  event: EventDetail;
  credential: ResponseCredential;
}

export function Participation({ event, credential }: ParticipationProps) {
  const toast = useToast();
  const me = event.respondents.find((respondent) => respondent.id === credential.responseId);
  const [mySlots, setMySlots] = useState<ReadonlySet<number>>(() => new Set(me?.slots ?? []));
  const paging = useGridPaging(event.dates);
  const saver = useSlotSaver({
    slug: event.slug,
    credential,
    onBadToken: () => {
      toast.show('다른 기기에서 이 응답을 가져갔어요. 이름을 다시 눌러 주세요.', LONG_TOAST_MS);
      setCredential(event.slug, null);
    },
  });

  function commit(next: Set<number>) {
    setMySlots(next);
    saver.schedule(sortedCodes(next));
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-4 pt-5 pb-14">
      <header className="flex flex-col gap-0.5">
        <h1 className="text-[21px] font-bold tracking-tight text-balance">
          {event.title} · 언제 돼요?
        </h1>
        <p className="text-sm text-muted">{me?.name}님의 되는 시간</p>
      </header>
      <MyTime
        event={event}
        paging={paging}
        slots={mySlots}
        saveIndicator={<SaveIndicator status={saver.status} onRetry={saver.retry} />}
        onPreview={setMySlots}
        onCommit={commit}
      />
    </main>
  );
}
