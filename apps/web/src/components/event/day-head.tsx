// 그리드 요일 머리글 글자(요일 + 월/일). 일요일은 빨간색, 하루가 다 칠해졌으면 강조색으로 보여 준다.
// 칠하기 그리드는 버튼(하루 전체 칠하기)으로, 히트맵은 글자로만 감싸 쓴다.

import { monthDayLabel, SUNDAY, weekdayOf } from '@eonjedwae/core';
import { useFormat } from '@/lib/i18n/i18n-provider';

export function DayHeadText({ date, full = false }: { date: string; full?: boolean }) {
  const { weekdayShort } = useFormat();
  return (
    <span className="flex flex-col items-center gap-px pt-1 pb-1.5">
      <small className={`text-[11px] ${weekdayOf(date) === SUNDAY ? 'text-sunday' : 'text-muted'}`}>
        {weekdayShort(date)}
      </small>
      <span className={`text-[15px] font-semibold tabular-nums ${full ? 'text-accent' : ''}`}>
        {monthDayLabel(date)}
      </span>
    </span>
  );
}
