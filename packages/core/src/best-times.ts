// 추천 시간 계산. 같은 사람 조합이 이어지는 칸을 한 덩어리로 묶고, 가장 많은 사람이 되는 덩어리 상위 3개를 고른다.
// 전원 가능한 시간이 있으면 그것이 곧 최다 인원이라 자연히 먼저 나오고, 없으면 빠지는 사람과 함께 최다 인원 시간을 보여 준다.

import type { AvailabilityPerson } from '#availability';
import { availabilityByCode, availableAt, missingFrom } from '#availability';
import { encodeSlot, slotRange } from '#slots';

export const BEST_TIMES_LIMIT = 3;

export interface BestTime {
  dateIndex: number;
  /** 시간 모드만. 날짜만 모드는 null */
  startSlot: number | null;
  /** 이 칸은 포함하지 않는다. 날짜만 모드는 null */
  endSlot: number | null;
  availableIds: string[];
  missingIds: string[];
}

export interface BestTimesInput {
  dateCount: number;
  /** 시간 모드의 시간 범위. 날짜만 모드는 null */
  range: { startSlot: number; endSlot: number } | null;
  people: readonly AvailabilityPerson[];
}

interface Block {
  dateIndex: number;
  startSlot: number;
  endSlot: number;
  ids: readonly string[];
}

function timeBlocks(
  dateCount: number,
  range: { startSlot: number; endSlot: number },
  people: readonly AvailabilityPerson[],
): Block[] {
  const availability = availabilityByCode(people);
  const blocks: Block[] = [];
  for (let dateIndex = 0; dateIndex < dateCount; dateIndex++) {
    let current: Block | null = null;
    for (const slot of slotRange(range.startSlot, range.endSlot)) {
      const ids = availableAt(availability, encodeSlot({ dateIndex, slot }));
      if (current && current.ids.join() === ids.join()) {
        current.endSlot = slot + 1;
        continue;
      }
      if (current && current.ids.length) blocks.push(current);
      current = { dateIndex, startSlot: slot, endSlot: slot + 1, ids };
    }
    if (current && current.ids.length) blocks.push(current);
  }
  return blocks;
}

function topByCount<T extends { ids: readonly string[] }>(
  items: readonly T[],
  compare: (a: T, b: T) => number,
): T[] {
  const max = Math.max(0, ...items.map((item) => item.ids.length));
  if (!max) return [];
  return items
    .filter((item) => item.ids.length === max)
    .sort(compare)
    .slice(0, BEST_TIMES_LIMIT);
}

export function findBestTimes({ dateCount, range, people }: BestTimesInput): BestTime[] {
  if (!range) {
    const availability = availabilityByCode(people);
    const days = Array.from({ length: dateCount }, (_, dateIndex) => ({
      dateIndex,
      ids: availableAt(availability, dateIndex),
    }));
    return topByCount(days, (a, b) => a.dateIndex - b.dateIndex).map(({ dateIndex, ids }) => ({
      dateIndex,
      startSlot: null,
      endSlot: null,
      availableIds: [...ids],
      missingIds: missingFrom(people, ids),
    }));
  }
  const blocks = timeBlocks(dateCount, range, people);
  return topByCount(
    blocks,
    (a, b) =>
      b.endSlot - b.startSlot - (a.endSlot - a.startSlot) ||
      a.dateIndex - b.dateIndex ||
      a.startSlot - b.startSlot,
  ).map(({ dateIndex, startSlot, endSlot, ids }) => ({
    dateIndex,
    startSlot,
    endSlot,
    availableIds: [...ids],
    missingIds: missingFrom(people, ids),
  }));
}
