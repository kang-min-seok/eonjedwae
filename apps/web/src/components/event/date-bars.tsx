// ⑥ 날짜만 모드 결과. 후보 날짜별로 되는 사람 수를 막대로 보여 주고, 날짜를 누르면 명단 시트를 연다.
// 시간 칸이 없는 모드라 히트맵 대신 한 줄짜리 막대가 한눈에 비교하기 쉽다.

'use client';

import { availabilityByCode, availableAt, SUNDAY, weekdayOf } from '@eonjedwae/core';
import type { Respondent } from '@eonjedwae/data';
import { useMemo, useState } from 'react';
import { WhoSheet } from '@/components/event/who-sheet';
import { useFormat, useMessages } from '@/lib/i18n/i18n-provider';

const PERCENT = 100;

interface DateBarsProps {
  dates: readonly string[];
  people: readonly Respondent[];
}

export function DateBars({ dates, people }: DateBarsProps) {
  const { results } = useMessages();
  const { dateLabel } = useFormat();
  const availability = useMemo(() => availabilityByCode(people), [people]);
  const [picked, setPicked] = useState<number | null>(null);
  const total = Math.max(1, people.length);
  const pickedIds = picked === null ? [] : availableAt(availability, picked);

  return (
    <section className="flex flex-col gap-1.5">
      <p className="text-[13px] text-muted">{results.dateHint}</p>
      <ul className="flex flex-col gap-1">
        {dates.map((date, dateIndex) => {
          const count = availableAt(availability, dateIndex).length;
          return (
            <li key={date}>
              <button
                type="button"
                onClick={() => setPicked(dateIndex)}
                className="grid w-full grid-cols-[76px_1fr_44px] items-center gap-2 rounded-lg px-1 py-1.5 text-left hover:bg-line-soft"
              >
                <span
                  className={`text-sm font-semibold tabular-nums ${
                    weekdayOf(date) === SUNDAY ? 'text-sunday' : ''
                  }`}
                >
                  {dateLabel(date)}
                </span>
                <span className="h-3 overflow-hidden rounded-full bg-line-soft">
                  <span
                    className="block h-full rounded-full bg-accent"
                    style={{ width: `${(count / total) * PERCENT}%` }}
                  />
                </span>
                <span className="text-right text-sm text-muted tabular-nums">
                  {results.countShort(count)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== null && (
        <WhoSheet
          title={dateLabel(dates[picked] ?? '')}
          available={people.filter((person) => pickedIds.includes(person.id)).map((p) => p.name)}
          missing={people.filter((person) => !pickedIds.includes(person.id)).map((p) => p.name)}
          onClose={() => setPicked(null)}
        />
      )}
    </section>
  );
}
