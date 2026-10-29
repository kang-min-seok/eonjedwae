// ⑤ 날짜만 모드 칠하기. 후보 날짜 달력에서 되는 날을 탭해 켜고 끈다(칸 코드 = 날짜순번).
// 시간 칸이 없으니 꾹 누르기 없이 탭 한 번으로 바꾸고, 바꿀 때마다 onCommit으로 저장을 맡긴다.

import { dayOfMonth, toggleCode } from '@eonjedwae/core';
import type { SlotSet } from '@eonjedwae/core';
import { DateCalendar } from '@/components/event/date-calendar';
import { useFormat, useMessages } from '@/lib/i18n/i18n-provider';

interface DatePaintProps {
  dates: readonly string[];
  slots: SlotSet;
  onCommit(next: Set<number>): void;
}

export function DatePaint({ dates, slots, onCommit }: DatePaintProps) {
  const { paint } = useMessages();
  const { dateLabel } = useFormat();
  return (
    <DateCalendar
      dates={dates}
      renderDate={(date, dateIndex) => {
        const on = slots.has(dateIndex);
        return (
          <button
            type="button"
            aria-pressed={on}
            aria-label={paint.dateAvailable(dateLabel(date))}
            onClick={() => onCommit(toggleCode(slots, dateIndex))}
            className={`m-0.5 flex aspect-square w-[calc(100%-4px)] items-center justify-center rounded-xl border text-[15px] font-semibold tabular-nums ${
              on ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-bg'
            }`}
          >
            {dayOfMonth(date)}
          </button>
        );
      }}
    />
  );
}
