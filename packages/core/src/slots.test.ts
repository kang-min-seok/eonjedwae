// slots.ts 테스트 — 칸 인코딩 왕복, 범위 목록, 시각 라벨, 프리셋, 모임 범위 판정.

import { describe, expect, it } from 'vitest';
import {
  dayCodes,
  decodeSlot,
  durationLabel,
  encodeSlot,
  isSlotInEvent,
  isValidTimeRange,
  slotLabel,
  slotRange,
  TIME_PRESETS,
} from '#slots';

describe('slots', () => {
  it('인코딩·디코딩이 왕복한다', () => {
    for (const position of [
      { dateIndex: 0, slot: 0 },
      { dateIndex: 0, slot: 47 },
      { dateIndex: 3, slot: 36 },
      { dateIndex: 30, slot: 18 },
    ]) {
      expect(decodeSlot(encodeSlot(position))).toEqual(position);
    }
    expect(encodeSlot({ dateIndex: 2, slot: 36 })).toBe(132);
  });

  it('범위 칸 목록은 끝을 포함하지 않는다', () => {
    expect(slotRange(36, 40)).toEqual([36, 37, 38, 39]);
    expect(slotRange(5, 5)).toEqual([]);
    expect(dayCodes(1, 46, 48)).toEqual([94, 95]);
  });

  it('시각 라벨', () => {
    expect(slotLabel(0)).toBe('00:00');
    expect(slotLabel(19)).toBe('09:30');
    expect(slotLabel(38)).toBe('19:00');
    expect(slotLabel(48)).toBe('24:00');
    expect(durationLabel(3)).toBe('1시간 30분');
    expect(durationLabel(1)).toBe('30분');
    expect(durationLabel(4)).toBe('2시간');
  });

  it('프리셋 3개는 모두 유효한 범위다', () => {
    expect(TIME_PRESETS.map(({ startSlot, endSlot }) => [startSlot, endSlot])).toEqual([
      [36, 48],
      [20, 36],
      [18, 48],
    ]);
    for (const { startSlot, endSlot } of TIME_PRESETS) {
      expect(isValidTimeRange(startSlot, endSlot)).toBe(true);
    }
  });

  it('시간 범위는 최소 1시간, 0~48 안', () => {
    expect(isValidTimeRange(36, 37)).toBe(false);
    expect(isValidTimeRange(36, 38)).toBe(true);
    expect(isValidTimeRange(-1, 10)).toBe(false);
    expect(isValidTimeRange(40, 49)).toBe(false);
  });

  it('모임 범위 안 칸인지 판정한다', () => {
    const range = { startSlot: 36, endSlot: 48 };
    expect(isSlotInEvent(encodeSlot({ dateIndex: 1, slot: 36 }), 2, range)).toBe(true);
    expect(isSlotInEvent(encodeSlot({ dateIndex: 1, slot: 35 }), 2, range)).toBe(false);
    expect(isSlotInEvent(encodeSlot({ dateIndex: 2, slot: 40 }), 2, range)).toBe(false);
    expect(isSlotInEvent(2, 3, null)).toBe(true);
    expect(isSlotInEvent(3, 3, null)).toBe(false);
    expect(isSlotInEvent(-1, 3, null)).toBe(false);
  });
});
