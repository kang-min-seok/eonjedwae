// ⑥ 시간 모드 히트맵. 칸마다 되는 사람 수를 숫자와 색 농도(1~5단계)로 보여 주고, 칸을 누르면 명단 시트를 연다.
// 칠하기 그리드와 같은 틀(TimeGridFrame)·같은 날짜 페이지를 써서 내 시간과 모두의 시간을 같은 자리에서 비교하게 한다.

'use client';

import { availabilityByCode, availableAt, encodeSlot, heatLevel, slotLabel } from '@eonjedwae/core';
import type { Respondent, TimeEvent } from '@eonjedwae/data';
import { useMemo, useState } from 'react';
import { DayHeadText } from '@/components/event/day-head';
import { cellBorderClass, TimeGridFrame } from '@/components/event/time-grid-frame';
import type { GridPaging } from '@/components/event/use-grid-paging';
import { WhoSheet } from '@/components/event/who-sheet';
import { useFormat, useMessages } from '@/lib/i18n/i18n-provider';

const HEAT_CLASSES = ['', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4', 'bg-heat-5'];

interface HeatmapProps {
  event: TimeEvent;
  people: readonly Respondent[];
  paging: GridPaging;
}

export function Heatmap({ event, people, paging }: HeatmapProps) {
  const { results } = useMessages();
  const { dateLabel } = useFormat();
  const availability = useMemo(() => availabilityByCode(people), [people]);
  const [picked, setPicked] = useState<{ dateIndex: number; slot: number } | null>(null);
  const total = people.length;
  const nameOf = new Map(people.map((person) => [person.id, person.name]));
  const pickedIds = picked ? availableAt(availability, encodeSlot(picked)) : [];

  return (
    <>
      <TimeGridFrame
        paging={paging}
        startSlot={event.startSlot}
        endSlot={event.endSlot}
        bandNote={<p className="text-[13px] text-muted">{results.heatHint}</p>}
        renderHead={(dateIndex) => <DayHeadText date={event.dates[dateIndex] ?? ''} />}
        renderCell={(dateIndex, slot, column) => {
          const code = encodeSlot({ dateIndex, slot });
          const count = availableAt(availability, code).length;
          const level = heatLevel(count, total);
          const allIn = count > 0 && count === total;
          const isPicked = picked?.dateIndex === dateIndex && picked.slot === slot;
          return (
            <div
              key={code}
              role="button"
              tabIndex={-1}
              aria-label={`${dateLabel(event.dates[dateIndex] ?? '')} ${slotLabel(slot)} ${results.people(count)}`}
              onClick={() => setPicked({ dateIndex, slot })}
              className={`relative grid cursor-pointer place-items-center text-[11px] font-semibold tabular-nums ${cellBorderClass(
                slot,
                column,
              )} ${HEAT_CLASSES[level] ?? ''} ${allIn ? 'text-accent-ink' : 'text-fg/75'} ${
                isPicked ? 'shadow-[inset_0_0_0_2px_var(--color-fg)]' : ''
              }`}
            >
              {count > 0 ? count : ''}
            </div>
          );
        }}
      />
      {picked && (
        <WhoSheet
          title={`${dateLabel(event.dates[picked.dateIndex] ?? '')} ${slotLabel(picked.slot)}~${slotLabel(
            picked.slot + 1,
          )}`}
          available={pickedIds.map((id) => nameOf.get(id) ?? '')}
          missing={people.filter((person) => !pickedIds.includes(person.id)).map((p) => p.name)}
          onClose={() => setPicked(null)}
        />
      )}
    </>
  );
}
