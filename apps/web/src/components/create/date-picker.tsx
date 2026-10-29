// ① 후보 날짜 달력. 두 달씩 보여 주고, 탭으로 한 날짜를 토글하거나 가로로 쭉 끌어 여러 날을 한 번에 고른다.
// 지난 날·90일 밖은 고를 수 없고, 31일을 넘기려 하면 onLimit으로 알린다. 세로로 밀면 페이지가 스크롤된다(touch-action: pan-y).

'use client';

import {
  addDays,
  calendarMonthsFrom,
  datesBetween,
  DATE_WINDOW_DAYS,
  DATES_MAX_COUNT,
  dayOfMonth,
  isSelectableDate,
  SATURDAY,
  SUNDAY,
  weekdayOf,
} from '@eonjedwae/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import { useFormat, useMessages } from '@/lib/i18n/i18n-provider';

const VISIBLE_MONTHS = 2;
/** 오늘 + 90일은 최대 4개 달에 걸친다 */
const MAX_WINDOW_MONTHS = 4;
const DATE_ATTRIBUTE = 'data-date';

interface DatePickerProps {
  today: string;
  selected: ReadonlySet<string>;
  onChange(next: Set<string>): void;
  onLimit(): void;
}

interface Gesture {
  pointerId: number;
  add: boolean;
  snapshot: ReadonlySet<string>;
  /** 지금까지 지나간 날짜(시작 날짜 포함) */
  path: Set<string>;
  last: string;
  dragged: boolean;
  limited: boolean;
}

function dateAt(x: number, y: number): string | null {
  const element = document.elementFromPoint(x, y)?.closest(`[${DATE_ATTRIBUTE}]`);
  return element?.getAttribute(DATE_ATTRIBUTE) ?? null;
}

export function DatePicker({ today, selected, onChange, onLimit }: DatePickerProps) {
  const { create } = useMessages();
  const format = useFormat();
  const months = useMemo(() => {
    const last = addDays(today, DATE_WINDOW_DAYS);
    const all = calendarMonthsFrom(today, MAX_WINDOW_MONTHS);
    return all.filter((month) => month.key <= last.slice(0, 7));
  }, [today]);
  const [offset, setOffset] = useState(0);
  const visible = months.slice(offset, offset + VISIBLE_MONTHS);
  const gesture = useRef<Gesture | null>(null);
  const latest = useRef({ selected, onChange, onLimit });

  useEffect(() => {
    latest.current = { selected, onChange, onLimit };
  });

  /** 시작 시점 선택에 지나간 경로 전체를 다시 씌운다 — 렌더 사이에 여러 번 움직여도 빠지는 날이 없다. */
  function apply(current: Gesture) {
    const next = new Set(current.snapshot);
    for (const date of current.path) {
      if (!isSelectableDate(date, today)) continue;
      if (!current.add) {
        next.delete(date);
        continue;
      }
      if (next.size >= DATES_MAX_COUNT && !next.has(date)) {
        if (!current.limited) latest.current.onLimit();
        current.limited = true;
        continue;
      }
      next.add(date);
    }
    latest.current.onChange(next);
  }

  useEffect(() => {
    function onMove(event: globalThis.PointerEvent) {
      const current = gesture.current;
      if (!current || event.pointerId !== current.pointerId) return;
      const date = dateAt(event.clientX, event.clientY);
      if (!date || date === current.last) return;
      for (const passed of datesBetween(current.last, date)) current.path.add(passed);
      current.last = date;
      current.dragged = true;
      apply(current);
    }
    function onUp(event: globalThis.PointerEvent) {
      const current = gesture.current;
      if (!current || event.pointerId !== current.pointerId) return;
      gesture.current = null;
      if (!current.dragged) apply(current);
    }
    function onCancel(event: globalThis.PointerEvent) {
      if (gesture.current?.pointerId === event.pointerId) gesture.current = null;
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
    // apply는 매 렌더 새로 만들어지지만 최신 콜백은 latest ref로 읽는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);

  function startGesture(pointerId: number, date: string): Gesture {
    return {
      pointerId,
      add: !selected.has(date),
      snapshot: selected,
      path: new Set([date]),
      last: date,
      dragged: false,
      limited: false,
    };
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const date = (event.target as Element)
      .closest(`[${DATE_ATTRIBUTE}]`)
      ?.getAttribute(DATE_ATTRIBUTE);
    if (!date || !isSelectableDate(date, today)) return;
    if (event.pointerType === 'mouse') event.preventDefault();
    gesture.current = startGesture(event.pointerId, date);
  }

  /** 포인터는 위에서 처리하고, 키보드(Enter·Space)로 누른 경우만 여기서 토글한다. */
  function onKeyboardClick(event: MouseEvent<HTMLButtonElement>, date: string) {
    if (event.detail !== 0) return;
    apply(startGesture(-1, date));
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === ' ') event.preventDefault();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label={create.prevMonth}
          disabled={offset === 0}
          onClick={() => setOffset((value) => value - 1)}
          className="h-9 w-10 rounded-lg border border-line bg-surface text-lg disabled:opacity-30"
        >
          ‹
        </button>
        <span className="text-sm font-semibold tabular-nums">
          {visible.map((month) => format.monthTitle(month.year, month.month)).join(' · ')}
        </span>
        <button
          type="button"
          aria-label={create.nextMonth}
          disabled={offset + VISIBLE_MONTHS >= months.length}
          onClick={() => setOffset((value) => value + 1)}
          className="h-9 w-10 rounded-lg border border-line bg-surface text-lg disabled:opacity-30"
        >
          ›
        </button>
      </div>
      <div
        onPointerDown={onPointerDown}
        onContextMenu={(event) => event.preventDefault()}
        className="grid touch-pan-y gap-5 select-none md:grid-cols-2"
      >
        {visible.map((month) => (
          <section
            key={month.key}
            aria-label={format.monthTitle(month.year, month.month)}
            className="rounded-2xl border border-line bg-surface p-3"
          >
            <h2 className="mb-2 text-center text-[15px] font-semibold">
              {format.monthName(month.year, month.month)}
            </h2>
            <div className="grid grid-cols-7 text-center text-[11px] text-muted">
              {format.weekdayHeads.map((head, index) => (
                <span key={index} className={index === SUNDAY ? 'text-sunday' : undefined}>
                  {head}
                </span>
              ))}
            </div>
            {month.weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="grid grid-cols-7">
                {week.map((date, dayIndex) => {
                  if (!date) return <span key={dayIndex} />;
                  const selectable = isSelectableDate(date, today);
                  const on = selected.has(date);
                  const weekday = weekdayOf(date);
                  return (
                    <button
                      key={date}
                      type="button"
                      data-date={date}
                      disabled={!selectable}
                      aria-pressed={on}
                      aria-label={format.fullDateLabel(date)}
                      onClick={(event) => onKeyboardClick(event, date)}
                      onKeyDown={onKeyDown}
                      className={`m-0.5 flex aspect-square items-center justify-center rounded-xl text-[15px] tabular-nums disabled:opacity-25 ${
                        on
                          ? 'bg-accent text-accent-ink'
                          : weekday === SUNDAY
                            ? 'text-sunday'
                            : weekday === SATURDAY
                              ? 'text-accent'
                              : ''
                      } ${date === today && !on ? 'ring-1 ring-line ring-inset' : ''}`}
                    >
                      {dayOfMonth(date)}
                    </button>
                  );
                })}
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
