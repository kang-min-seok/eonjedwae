// ⑤ 내 시간 칠하기 패널. 안내 문구·꾹 누르기 안내 카드·칠하기 그리드(또는 날짜 달력)·칠한 시간 요약과 저장 상태를 묶는다.
// 짧게 탭하면 꾹 누르기를 알려 주고, 첫 드래그에 성공하면 칭찬 한 번 뒤 안내 카드를 영구히 숨긴다.

'use client';

import { durationLabel } from '@eonjedwae/core';
import type { SlotSet } from '@eonjedwae/core';
import type { EventDetail } from '@eonjedwae/data';
import { useRef } from 'react';
import type { ReactNode } from 'react';
import { CoachCard } from '@/components/event/coach-card';
import { DatePaint } from '@/components/event/date-paint';
import { PaintGrid } from '@/components/event/paint-grid';
import type { GridPaging } from '@/components/event/use-grid-paging';
import type { PaintInput } from '@/components/event/use-hold-to-paint';
import { useToast } from '@/components/ui/toast';
import { track } from '@/lib/analytics';
import { markCoachLearned, useCoachLearned } from '@/lib/coach-learned';

interface MyTimeProps {
  event: EventDetail;
  paging: GridPaging;
  slots: SlotSet;
  bandTop?: ReactNode;
  saveIndicator: ReactNode;
  onPreview(next: Set<number>): void;
  onCommit(next: Set<number>): void;
}

function paintedSummary(event: EventDetail, count: number): string {
  if (!count) return '아직 칠한 시간이 없어요';
  return event.mode === 'time' ? `내가 칠한 시간 ${durationLabel(count)}` : `되는 날 ${count}일`;
}

export function MyTime({
  event,
  paging,
  slots,
  bandTop,
  saveIndicator,
  onPreview,
  onCommit,
}: MyTimeProps) {
  const toast = useToast();
  const learned = useCoachLearned();
  const startedAt = useRef(0);
  const hinted = useRef(false);
  const dragged = useRef(false);

  function onTap(input: PaintInput) {
    if (learned) return;
    toast.show('여러 칸은 꾹 누른 채로 움직이면 한 번에 칠해져요.');
    if (hinted.current) return;
    hinted.current = true;
    track('paint_hint_shown', { event_slug: event.slug, input });
  }

  function onDragged(input: PaintInput) {
    if (!dragged.current) {
      dragged.current = true;
      track('first_drag_painted', {
        event_slug: event.slug,
        input,
        ms_since_start: Math.round(performance.now() - startedAt.current),
      });
    }
    if (learned) return;
    markCoachLearned();
    toast.show('잘했어요. 이제 되는 시간을 다 칠하면 끝이에요.');
  }

  const summary = (
    <div className="flex items-center justify-between gap-3 text-[13px] text-muted tabular-nums">
      <span>{paintedSummary(event, slots.size)}</span>
      {saveIndicator}
    </div>
  );

  if (event.mode === 'date') {
    return (
      <section className="flex flex-col gap-3">
        {bandTop && <div className="sticky top-0 z-10 bg-bg pt-1.5">{bandTop}</div>}
        <p className="text-[15px] leading-normal text-muted">
          되는 날을 모두 눌러 주세요. 다시 누르면 지워져요.
        </p>
        <DatePaint dates={event.dates} slots={slots} onCommit={onCommit} />
        {summary}
      </section>
    );
  }

  return (
    <section
      className="flex flex-col gap-3"
      ref={(element) => {
        if (element && !startedAt.current) startedAt.current = performance.now();
      }}
    >
      <p className="text-[15px] leading-normal text-muted">
        되는 시간을 <strong className="text-fg">꾹 누른 채로 쭉</strong> 칠하세요. 날짜를 누르면
        하루 전체가 칠해져요.
      </p>
      {!learned && <CoachCard />}
      <PaintGrid
        event={event}
        paging={paging}
        slots={slots}
        bandTop={bandTop}
        bandNote={summary}
        onPreview={onPreview}
        onCommit={onCommit}
        onDragged={onDragged}
        onTap={onTap}
      />
    </section>
  );
}
