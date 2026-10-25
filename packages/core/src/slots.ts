// 칸 인코딩과 시간 칸 계산. 시간 모드 칸 = 날짜순번 × 48 + 30분 칸 번호, 날짜만 모드 칸 = 날짜순번.
// 서버 save_slots 검사와 같은 규칙이라 화면·MSW 목·SQL이 같은 숫자를 주고받는다.

export const SLOTS_PER_DAY = 48;
/** 시간 범위는 최소 1시간(30분 칸 2개). */
export const MIN_TIME_RANGE_SLOTS = 2;
const MINUTES_PER_SLOT = 30;
const MINUTES_PER_HOUR = 60;

export interface SlotPosition {
  dateIndex: number;
  /** 0~47, 0 = 00:00 */
  slot: number;
}

export function encodeSlot({ dateIndex, slot }: SlotPosition): number {
  return dateIndex * SLOTS_PER_DAY + slot;
}

export function decodeSlot(code: number): SlotPosition {
  return { dateIndex: Math.floor(code / SLOTS_PER_DAY), slot: code % SLOTS_PER_DAY };
}

/** [start, end) 칸 번호 목록. */
export function slotRange(start: number, end: number): number[] {
  return Array.from({ length: Math.max(0, end - start) }, (_, i) => start + i);
}

/** 칸 번호의 시작 시각. 48은 하루 끝이라 "24:00". */
export function slotLabel(slot: number): string {
  const minutes = slot * MINUTES_PER_SLOT;
  const hour = Math.floor(minutes / MINUTES_PER_HOUR);
  const minute = minutes % MINUTES_PER_HOUR;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/** 정각 칸이면 true (그리드에서 시 구분선·라벨을 그린다). */
export function isHourStart(slot: number): boolean {
  return (slot * MINUTES_PER_SLOT) % MINUTES_PER_HOUR === 0;
}

export function hourOf(slot: number): number {
  return Math.floor((slot * MINUTES_PER_SLOT) / MINUTES_PER_HOUR);
}

/** 칠한 칸 수 → "1시간 30분". */
export function durationLabel(slotCount: number): string {
  const minutes = slotCount * MINUTES_PER_SLOT;
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  return [hours ? `${hours}시간` : '', rest ? `${rest}분` : ''].filter(Boolean).join(' ');
}

export function isValidTimeRange(start: number, end: number): boolean {
  return (
    Number.isInteger(start) &&
    Number.isInteger(end) &&
    start >= 0 &&
    end <= SLOTS_PER_DAY &&
    end - start >= MIN_TIME_RANGE_SLOTS
  );
}

export const TIME_PRESETS = [
  { id: 'evening', label: '저녁', startSlot: 36, endSlot: 48 },
  { id: 'day', label: '낮', startSlot: 20, endSlot: 36 },
  { id: 'all-day', label: '하루 종일', startSlot: 18, endSlot: 48 },
] as const;

export type TimePreset = (typeof TIME_PRESETS)[number];

/** 한 날짜의 모든 칸 코드 (시간 모드). */
export function dayCodes(dateIndex: number, startSlot: number, endSlot: number): number[] {
  return slotRange(startSlot, endSlot).map((slot) => encodeSlot({ dateIndex, slot }));
}

/** 모임 범위 안의 칸 코드인지. 시간 모드는 범위가 있고, 날짜만 모드는 null. */
export function isSlotInEvent(
  code: number,
  dateCount: number,
  range: { startSlot: number; endSlot: number } | null,
): boolean {
  if (!Number.isInteger(code) || code < 0) return false;
  if (!range) return code < dateCount;
  const { dateIndex, slot } = decodeSlot(code);
  return dateIndex < dateCount && slot >= range.startSlot && slot < range.endSlot;
}
