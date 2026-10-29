// 시간 그리드 공통 틀. 위에 고정되는 띠(날짜 넘기기·요일 머리글)와 왼쪽 시간 열, 날짜 × 30분 칸 영역의 배치를 맡는다.
// 칠하기 그리드와 히트맵이 칸 내용만 다르고 배치는 같아서, 칸과 머리글은 렌더 함수로 받는다.

import { hourOf, isHourStart, slotRange } from '@eonjedwae/core';
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import type { GridPaging } from '@/components/event/use-grid-paging';
import { useMessages } from '@/lib/i18n/i18n-provider';

interface TimeGridFrameProps {
  paging: GridPaging;
  startSlot: number;
  endSlot: number;
  /** 날짜 넘기기 줄 아래(저장 상태 등) */
  bandNote?: ReactNode;
  renderHead(dateIndex: number): ReactNode;
  renderCell(dateIndex: number, slot: number, column: number): ReactNode;
  bandRef?: Ref<HTMLDivElement>;
  cellsRef?: Ref<HTMLDivElement>;
  cellsProps?: HTMLAttributes<HTMLDivElement>;
}

export function TimeGridFrame({
  paging,
  startSlot,
  endSlot,
  bandNote,
  renderHead,
  renderCell,
  bandRef,
  cellsRef,
  cellsProps,
}: TimeGridFrameProps) {
  const { paint } = useMessages();
  const slots = slotRange(startSlot, endSlot);
  const columns = { gridTemplateColumns: `repeat(${paging.pageDates.length}, minmax(0, 1fr))` };

  return (
    <div className="flex flex-col">
      <div
        ref={bandRef}
        className="sticky top-[var(--band-top,env(safe-area-inset-top))] z-10 flex flex-col gap-2 bg-bg pt-1.5"
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            aria-label={paint.prevDates}
            disabled={!paging.canPrev}
            onClick={paging.prev}
            className="h-9 w-10 rounded-lg border border-line bg-surface text-lg disabled:opacity-30"
          >
            ‹
          </button>
          <span className="text-sm font-semibold tabular-nums">{paging.label}</span>
          <button
            type="button"
            aria-label={paint.nextDates}
            disabled={!paging.canNext}
            onClick={paging.next}
            className="h-9 w-10 rounded-lg border border-line bg-surface text-lg disabled:opacity-30"
          >
            ›
          </button>
        </div>
        {bandNote}
        <div className="grid grid-cols-[46px_1fr]">
          <span />
          <div className="grid" style={columns}>
            {paging.pageDates.map((dateIndex) => (
              <div key={dateIndex} className="flex justify-center">
                {renderHead(dateIndex)}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[46px_1fr] overflow-hidden rounded-xl border border-line bg-surface">
        <div aria-hidden className="grid auto-rows-[30px] border-r border-line bg-rail">
          {slots.map((slot) => (
            <span
              key={slot}
              className={`border-t pt-0.5 pr-1.5 text-right text-[11px] text-muted tabular-nums ${
                isHourStart(slot) ? 'border-line' : 'border-transparent'
              }`}
            >
              {isHourStart(slot) ? paint.hour(hourOf(slot)) : ''}
            </span>
          ))}
        </div>
        <div
          ref={cellsRef}
          {...cellsProps}
          className={`grid auto-rows-[30px] ${cellsProps?.className ?? ''}`}
          style={columns}
        >
          {slots.flatMap((slot) =>
            paging.pageDates.map((dateIndex, column) => renderCell(dateIndex, slot, column)),
          )}
        </div>
      </div>
    </div>
  );
}

/** 칸 테두리: 첫 열은 왼쪽 선 없음, 정각 행은 실선·30분 행은 점선. */
export function cellBorderClass(slot: number, column: number): string {
  return `border-t ${isHourStart(slot) ? 'border-line' : 'border-dashed border-t-line-soft'} ${
    column === 0 ? '' : 'border-l border-l-line-soft'
  }`;
}
