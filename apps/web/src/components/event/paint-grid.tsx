// ⑤ 시간 모드 칠하기 그리드. 꾹 눌러 끌면 사각형으로 칠하거나 지우고, 날짜 머리글을 누르면 그날 전체를 칠하거나 비운다.
// 칠하는 동안의 미리보기는 onPreview, 손을 뗀 확정 값은 onCommit으로 올려 저장은 상위가 맡는다.

'use client';

import {
  dayCodes,
  encodeSlot,
  isAllPainted,
  slotLabel,
  toggleCode,
  toggleCodes,
} from '@eonjedwae/core';
import type { SlotSet } from '@eonjedwae/core';
import type { TimeEvent } from '@eonjedwae/data';
import { useRef } from 'react';
import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { DayHeadText } from '@/components/event/day-head';
import { PressRing } from '@/components/event/press-ring';
import { cellBorderClass, TimeGridFrame } from '@/components/event/time-grid-frame';
import type { GridPaging } from '@/components/event/use-grid-paging';
import {
  DATE_INDEX_ATTRIBUTE,
  LONG_PRESS_MS,
  SLOT_ATTRIBUTE,
  useHoldToPaint,
} from '@/components/event/use-hold-to-paint';
import type { PaintInput } from '@/components/event/use-hold-to-paint';
import { useFormat, useMessages } from '@/lib/i18n/i18n-provider';

interface PaintGridProps {
  event: TimeEvent;
  paging: GridPaging;
  slots: SlotSet;
  bandNote?: ReactNode;
  onPreview(next: Set<number>): void;
  onCommit(next: Set<number>): void;
  onDragged(input: PaintInput): void;
  onTap(input: PaintInput): void;
  /** 터치도 꾹 누르지 않고 바로 칠한다(넓은 화면) */
  instantTouch: boolean;
}

const pressStyle = { '--press-ms': `${LONG_PRESS_MS}ms` } as CSSProperties;

export function PaintGrid({
  event,
  paging,
  slots,
  bandNote,
  onPreview,
  onCommit,
  onDragged,
  onTap,
  instantTouch,
}: PaintGridProps) {
  const { paint } = useMessages();
  const { dateLabel } = useFormat();
  const cellsRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const { ring, armedCode, clearRing } = useHoldToPaint({
    enabled: true,
    cellsRef,
    bandRef,
    visibleDates: paging.pageDates,
    slots,
    onPreview,
    onCommit,
    onDragged,
    onTap,
    instantTouch,
  });

  /** 키보드·보조기기로 칸을 누른 경우(포인터 이벤트 없이 click만 옴) 한 칸을 바꾼다. */
  function onCellsClick(clickEvent: MouseEvent<HTMLDivElement>) {
    if (clickEvent.detail !== 0) return;
    const cell = (clickEvent.target as Element).closest(`[${SLOT_ATTRIBUTE}]`);
    if (!cell) return;
    const code = encodeSlot({
      dateIndex: Number(cell.getAttribute(DATE_INDEX_ATTRIBUTE)),
      slot: Number(cell.getAttribute(SLOT_ATTRIBUTE)),
    });
    onCommit(toggleCode(slots, code));
  }

  return (
    <div style={pressStyle}>
      <TimeGridFrame
        paging={paging}
        startSlot={event.startSlot}
        endSlot={event.endSlot}
        bandNote={bandNote}
        bandRef={bandRef}
        cellsRef={cellsRef}
        cellsProps={{
          className: 'paint-cells',
          onClick: onCellsClick,
          ...{ 'data-instant-touch': instantTouch ? '' : undefined },
        }}
        renderHead={(dateIndex) => {
          const date = event.dates[dateIndex] ?? '';
          const codes = dayCodes(dateIndex, event.startSlot, event.endSlot);
          return (
            <button
              type="button"
              onClick={() => onCommit(toggleCodes(slots, codes))}
              aria-label={paint.paintDay(dateLabel(date))}
              className="rounded-lg underline decoration-muted decoration-dotted underline-offset-[5px]"
            >
              <DayHeadText date={date} full={isAllPainted(slots, codes)} />
            </button>
          );
        }}
        renderCell={(dateIndex, slot, column) => {
          const code = encodeSlot({ dateIndex, slot });
          const on = slots.has(code);
          return (
            <div
              key={code}
              role="button"
              tabIndex={-1}
              aria-pressed={on}
              aria-label={`${dateLabel(event.dates[dateIndex] ?? '')} ${slotLabel(slot)}`}
              {...{ [DATE_INDEX_ATTRIBUTE]: dateIndex, [SLOT_ATTRIBUTE]: slot }}
              className={`paint-cell relative ${cellBorderClass(slot, column)} ${on ? 'bg-accent' : ''} ${
                armedCode === code ? 'cell-armed' : ''
              }`}
            />
          );
        }}
      />
      <PressRing ring={ring} onDone={clearRing} />
    </div>
  );
}
