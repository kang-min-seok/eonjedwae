// ⑥ 추천 시간 카드("이때 만나면 돼요") 최대 3개. 날짜·시각 범위·인원과 빠지는 사람을 보여 준다.
// 응답이 나 혼자면 아직 비교할 게 없으니 친구를 기다리라는 안내를 대신 보여 준다.

import { dateLabel, findBestTimes, slotLabel } from '@eonjedwae/core';
import type { BestTime } from '@eonjedwae/core';
import type { EventDetail, Respondent } from '@eonjedwae/data';

interface BestTimesProps {
  event: EventDetail;
  people: readonly Respondent[];
}

function whenLabel(event: EventDetail, best: BestTime): string {
  const date = dateLabel(event.dates[best.dateIndex] ?? '');
  if (best.startSlot === null || best.endSlot === null) return date;
  return `${date} ${slotLabel(best.startSlot)}~${slotLabel(best.endSlot)}`;
}

function whoLabel(best: BestTime, people: readonly Respondent[]): string {
  const total = people.length;
  if (!best.missingIds.length) return `${total}명 모두`;
  const names = people.filter((person) => best.missingIds.includes(person.id)).map((p) => p.name);
  return `${best.availableIds.length}/${total}명 · ${names.join(', ')} 빠짐`;
}

export function BestTimes({ event, people }: BestTimesProps) {
  if (people.length <= 1) {
    return (
      <p className="rounded-xl border border-dashed border-line bg-surface px-4 py-3 text-[15px] text-muted">
        친구들이 칠하면 겹치는 시간이 보여요. 링크를 단톡방에 보내 주세요.
      </p>
    );
  }

  const bests = findBestTimes({
    dateCount: event.dates.length,
    range: event.mode === 'time' ? { startSlot: event.startSlot, endSlot: event.endSlot } : null,
    people,
  });

  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="text-[13px] font-semibold text-muted">
        {bests.length ? '이때 만나면 돼요' : '아직 겹치는 시간이 없어요'}
      </h2>
      {bests.map((best, index) => (
        <div
          key={`${best.dateIndex}-${best.startSlot}`}
          className={`flex items-baseline justify-between gap-3 rounded-xl border bg-surface px-3 py-2.5 ${
            index === 0 ? 'border-accent' : 'border-line'
          }`}
        >
          <span className="font-semibold tabular-nums">{whenLabel(event, best)}</span>
          <span className="text-right text-[13px] text-muted">{whoLabel(best, people)}</span>
        </div>
      ))}
    </section>
  );
}
