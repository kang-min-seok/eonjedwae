// 칠하기 계산. 드래그 사각형 적용, 한 칸·하루 전체 토글을 칠한 칸 집합 → 새 집합으로 바꾸는 순수 함수다.
// 드래그 중에는 시작 시점 스냅샷에 사각형을 다시 씌워서, 되돌아가며 줄인 영역이 원래 상태로 복원되게 한다.

import type { SlotPosition } from '#slots';
import { encodeSlot } from '#slots';

export type SlotSet = ReadonlySet<number>;

/** 시작 칸이 비어 있으면 칠하기, 칠해져 있으면 지우기 드래그다. */
export function paintModeAt(set: SlotSet, code: number): boolean {
  return !set.has(code);
}

export interface PaintRectInput {
  snapshot: SlotSet;
  anchor: SlotPosition;
  current: SlotPosition;
  /** 화면에 보이는 날짜순번. 사각형의 열 범위는 이 순서로 정한다 */
  visibleDates: readonly number[];
  paint: boolean;
}

export function applyPaintRect({
  snapshot,
  anchor,
  current,
  visibleDates,
  paint,
}: PaintRectInput): Set<number> {
  const result = new Set(snapshot);
  const anchorCol = visibleDates.indexOf(anchor.dateIndex);
  const currentCol = visibleDates.indexOf(current.dateIndex);
  if (anchorCol < 0 || currentCol < 0) return result;
  const [col0, col1] = [Math.min(anchorCol, currentCol), Math.max(anchorCol, currentCol)];
  const [slot0, slot1] = [Math.min(anchor.slot, current.slot), Math.max(anchor.slot, current.slot)];
  for (let col = col0; col <= col1; col++) {
    const dateIndex = visibleDates[col] ?? 0;
    for (let slot = slot0; slot <= slot1; slot++) {
      const code = encodeSlot({ dateIndex, slot });
      if (paint) result.add(code);
      else result.delete(code);
    }
  }
  return result;
}

export function toggleCode(set: SlotSet, code: number): Set<number> {
  const result = new Set(set);
  if (result.has(code)) result.delete(code);
  else result.add(code);
  return result;
}

export function isAllPainted(set: SlotSet, codes: readonly number[]): boolean {
  return codes.length > 0 && codes.every((code) => set.has(code));
}

/** 전부 칠해져 있으면 전부 지우고, 하나라도 비어 있으면 전부 칠한다. */
export function toggleCodes(set: SlotSet, codes: readonly number[]): Set<number> {
  const result = new Set(set);
  const clear = isAllPainted(set, codes);
  for (const code of codes) {
    if (clear) result.delete(code);
    else result.add(code);
  }
  return result;
}

export function sortedCodes(set: SlotSet): number[] {
  return [...set].sort((a, b) => a - b);
}
