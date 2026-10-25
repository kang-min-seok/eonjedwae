// 날짜 계산. 앱은 날짜를 `YYYY-MM-DD` 문자열로만 다루고, "오늘"은 항상 한국 시간(Asia/Seoul) 기준이다.
// 기기 시간대와 무관하게 같은 결과를 내도록 Intl로 KST 날짜를 얻고, 날짜 산술은 UTC 자정 기준으로 한다.

import { DATE_WINDOW_DAYS, EXPIRY_DAYS } from '#limits';

const TIME_ZONE = 'Asia/Seoul';
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const WEEKDAYS = '일월화수목금토';
export const SUNDAY = 0;
export const SATURDAY = 6;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const kstDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function todayKst(now: Date = new Date()): string {
  return kstDateFormat.format(now);
}

function toUtcMs(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number);
  return Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1);
}

function fromUtcMs(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  return fromUtcMs(toUtcMs(value)) === value;
}

export function addDays(iso: string, days: number): string {
  return fromUtcMs(toUtcMs(iso) + days * MS_PER_DAY);
}

/** b - a (일). */
export function diffDays(a: string, b: string): number {
  return Math.round((toUtcMs(b) - toUtcMs(a)) / MS_PER_DAY);
}

/** 중복을 없애고 오름차순으로. */
export function normalizeDates(dates: readonly string[]): string[] {
  return [...new Set(dates)].sort();
}

/** 0 = 일요일. */
export function weekdayOf(iso: string): number {
  return new Date(toUtcMs(iso)).getUTCDay();
}

export function weekdayLabel(iso: string): string {
  return WEEKDAYS[weekdayOf(iso)] ?? '';
}

/** "10/25(일)" */
export function dateLabel(iso: string): string {
  return `${monthDayLabel(iso)}(${weekdayLabel(iso)})`;
}

/** "10/25" */
export function monthDayLabel(iso: string): string {
  const [, month, day] = iso.split('-').map(Number);
  return `${month}/${day}`;
}

export function dayOfMonth(iso: string): number {
  return Number(iso.slice(8, 10));
}

/** 오늘부터 DATE_WINDOW_DAYS일 뒤까지(양 끝 포함)면 고를 수 있다. */
export function isSelectableDate(iso: string, today: string): boolean {
  const offset = diffDays(today, iso);
  return offset >= 0 && offset <= DATE_WINDOW_DAYS;
}

export function isExpired(lastDate: string, today: string): boolean {
  return addDays(lastDate, EXPIRY_DAYS) < today;
}

export interface CalendarMonth {
  /** "2026-10" */
  key: string;
  year: number;
  month: number;
  /** 일요일 시작 주 단위. 그 달이 아닌 칸은 null */
  weeks: (string | null)[][];
}

const DAYS_PER_WEEK = 7;
const MONTHS_PER_YEAR = 12;

export function calendarMonth(year: number, month: number): CalendarMonth {
  const first = fromUtcMs(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: weekdayOf(first) }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => addDays(first, i)),
  ];
  while (cells.length % DAYS_PER_WEEK) cells.push(null);
  const weeks = Array.from({ length: cells.length / DAYS_PER_WEEK }, (_, i) =>
    cells.slice(i * DAYS_PER_WEEK, (i + 1) * DAYS_PER_WEEK),
  );
  return { key: first.slice(0, 7), year, month, weeks };
}

/** today가 속한 달부터 count개 달. */
export function calendarMonthsFrom(today: string, count: number): CalendarMonth[] {
  const [year = 0, month = 1] = today.split('-').map(Number);
  return Array.from({ length: count }, (_, i) => {
    const index = month - 1 + i;
    return calendarMonth(year + Math.floor(index / MONTHS_PER_YEAR), (index % MONTHS_PER_YEAR) + 1);
  });
}

/** a~b 사이(양 끝 포함) 날짜 목록. 순서 무관. */
export function datesBetween(a: string, b: string): string[] {
  const [from, to] = a <= b ? [a, b] : [b, a];
  return Array.from({ length: diffDays(from, to) + 1 }, (_, i) => addDays(from, i));
}
