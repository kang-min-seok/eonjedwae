// ⑤ 내 시간 칠하기 패널. 안내 문구·꾹 누르기 안내 카드·칠하기 그리드(또는 날짜 달력)·저장 실패 표시를 묶는다.
// 짧게 탭하면 꾹 누르기를 알려 주고, 첫 드래그에 성공하면 칭찬 한 번 뒤 안내 카드를 영구히 숨긴다.
// 768px 이상에서는 꾹 누르기 안내를 숨기고 터치도 즉시 칠한다.

'use client';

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
import { onceFor, track } from '@/lib/analytics';
import { markCoachLearned, useCoachLearned } from '@/lib/coach-learned';
import { useMessages } from '@/lib/i18n/i18n-provider';
import { useIsWide } from '@/lib/use-is-wide';

interface MyTimeProps {
  event: EventDetail;
  paging: GridPaging;
  slots: SlotSet;
  saveIndicator: ReactNode;
  onPreview(next: Set<number>): void;
  onCommit(next: Set<number>): void;
}

export function MyTime({ event, paging, slots, saveIndicator, onPreview, onCommit }: MyTimeProps) {
  const toast = useToast();
  const { paint } = useMessages();
  const learned = useCoachLearned();
  const isWide = useIsWide();
  const coached = !isWide && !learned;
  const startedAt = useRef(0);

  function onTap(input: PaintInput) {
    if (isWide || learned) return;
    toast.show(paint.tapHint);
    if (onceFor('paint_hint_shown', event.slug)) {
      track('paint_hint_shown', { event_slug: event.slug, input });
    }
  }

  function onDragged(input: PaintInput) {
    if (onceFor('first_drag_painted', event.slug)) {
      track('first_drag_painted', {
        event_slug: event.slug,
        input,
        ms_since_start: Math.round(performance.now() - startedAt.current),
      });
    }
    if (isWide || learned) return;
    markCoachLearned();
    toast.show(paint.dragPraise);
  }

  if (event.mode === 'date') {
    return (
      <section className="flex flex-col gap-3">
        <p className="text-[15px] leading-normal text-muted">{paint.dateHint}</p>
        <DatePaint dates={event.dates} slots={slots} onCommit={onCommit} />
        {saveIndicator}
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
      {!isWide && (
        <p className="text-[15px] leading-normal text-muted">
          {paint.timeHint.before}
          <strong className="text-fg">{paint.timeHint.strong}</strong>
          {paint.timeHint.after}
        </p>
      )}
      {coached && <CoachCard />}
      <PaintGrid
        event={event}
        paging={paging}
        slots={slots}
        bandNote={saveIndicator}
        onPreview={onPreview}
        onCommit={onCommit}
        onDragged={onDragged}
        onTap={onTap}
        instantTouch={isWide}
      />
    </section>
  );
}
