// 날짜만 모드의 후보 날짜 달력 배치. 후보 날짜가 걸친 달들을 일요일 시작 주 단위로 그리고, 후보 날짜 칸만 renderDate로 채운다.
// 날짜만 모드의 칠하기(⑤)와 결과(⑥)가 같은 달력 배치를 쓴다.

import { calendarMonth, dayOfMonth, SUNDAY } from '@eonjedwae/core';
import type { ReactNode } from 'react';
import { useFormat } from '@/lib/i18n/i18n-provider';
const MONTH_KEY_LENGTH = 7;

function monthsOf(dates: readonly string[]) {
  const keys = [...new Set(dates.map((date) => date.slice(0, MONTH_KEY_LENGTH)))];
  return keys.map((key) => {
    const [year = 0, month = 1] = key.split('-').map(Number);
    return calendarMonth(year, month);
  });
}

interface DateCalendarProps {
  dates: readonly string[];
  renderDate(date: string, dateIndex: number): ReactNode;
}

export function DateCalendar({ dates, renderDate }: DateCalendarProps) {
  const format = useFormat();
  const indexOf = new Map(dates.map((date, index) => [date, index]));
  return (
    <div className="flex flex-col gap-4">
      {monthsOf(dates).map((month) => (
        <section
          key={month.key}
          aria-label={format.monthTitle(month.year, month.month)}
          className="rounded-2xl border border-line bg-surface p-3"
        >
          <h3 className="mb-2 text-center text-[15px] font-semibold">
            {format.monthName(month.year, month.month)}
          </h3>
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
                const dateIndex = date ? indexOf.get(date) : undefined;
                if (date && dateIndex !== undefined) {
                  return <div key={date}>{renderDate(date, dateIndex)}</div>;
                }
                return (
                  <span
                    key={date ?? dayIndex}
                    className="m-0.5 flex aspect-square items-center justify-center text-[15px] text-muted opacity-30 tabular-nums"
                  >
                    {date ? dayOfMonth(date) : ''}
                  </span>
                );
              })}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
