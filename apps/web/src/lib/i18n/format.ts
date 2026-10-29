// 언어별 날짜 표기. 요일·월 이름은 Intl.DateTimeFormat이 만들고, 숫자 표기("10/25")는 core monthDayLabel을 쓴다.
// 앱 날짜는 시간대 없는 `YYYY-MM-DD`라 UTC 자정으로 만들고 UTC로 읽는다(기기 시간대와 무관). 포맷터는 언어·종류마다 한 번만 만든다.

import { addDays, monthDayLabel } from '@eonjedwae/core';
import type { Locale } from '@/lib/i18n/config';

const UTC = 'UTC';
/** 일요일. 요일 머리글을 일요일부터 만든다 */
const SUNDAY_ISO = '2026-10-25';
const DAYS_PER_WEEK = 7;

const FORMAT_OPTIONS = {
  weekdayShort: { weekday: 'short' },
  fullDate: { month: 'long', day: 'numeric', weekday: 'long' },
  monthTitle: { year: 'numeric', month: 'long' },
  monthName: { month: 'long' },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

type FormatKind = keyof typeof FORMAT_OPTIONS;

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(locale: Locale, kind: FormatKind): Intl.DateTimeFormat {
  const key = `${locale}:${kind}`;
  let cached = formatters.get(key);
  if (!cached) {
    cached = new Intl.DateTimeFormat(locale, { ...FORMAT_OPTIONS[kind], timeZone: UTC });
    formatters.set(key, cached);
  }
  return cached;
}

function utcDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function utcMonth(year: number, month: number): Date {
  return new Date(Date.UTC(year, month - 1, 1));
}

/** ko '일' / en 'Sun' */
export function weekdayShort(iso: string, locale: Locale): string {
  return formatter(locale, 'weekdayShort').format(utcDate(iso));
}

/** 일요일부터 7개 */
export function weekdayHeads(locale: Locale): string[] {
  return Array.from({ length: DAYS_PER_WEEK }, (_, i) =>
    weekdayShort(addDays(SUNDAY_ISO, i), locale),
  );
}

const DATE_LABEL: Record<Locale, (monthDay: string, weekday: string) => string> = {
  ko: (monthDay, weekday) => `${monthDay}(${weekday})`,
  en: (monthDay, weekday) => `${weekday} ${monthDay}`,
};

/** ko '10/25(일)' / en 'Sun 10/25' */
export function dateLabel(iso: string, locale: Locale): string {
  return DATE_LABEL[locale](monthDayLabel(iso), weekdayShort(iso, locale));
}

/** ko '10월 25일 일요일' / en 'Sunday, October 25' */
export function fullDateLabel(iso: string, locale: Locale): string {
  return formatter(locale, 'fullDate').format(utcDate(iso));
}

/** ko '2026년 10월' / en 'October 2026' */
export function monthTitle(year: number, month: number, locale: Locale): string {
  return formatter(locale, 'monthTitle').format(utcMonth(year, month));
}

/** ko '10월' / en 'October' */
export function monthName(year: number, month: number, locale: Locale): string {
  return formatter(locale, 'monthName').format(utcMonth(year, month));
}
