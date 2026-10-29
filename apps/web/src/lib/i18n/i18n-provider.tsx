// 클라이언트 컴포넌트용 언어 컨텍스트. 레이아웃이 언어 문자열만 넘기고, 사전은 여기서 정적 import한 표에서 고른다.
// 사전 값에 함수가 있어 서버에서 props로 직렬화해 넘길 수 없기 때문이다. 날짜 표기·앱 안 주소 함수도 언어를 묶어 돌려준다.

'use client';

import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n/config';
import {
  dateLabel,
  fullDateLabel,
  monthName,
  monthTitle,
  weekdayHeads,
  weekdayShort,
} from '@/lib/i18n/format';
import { MESSAGES } from '@/lib/i18n/messages';
import type { Messages } from '@/lib/i18n/messages';
import { localePath } from '@/lib/i18n/paths';

const LocaleContext = createContext<Locale | null>(null);

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  const locale = useContext(LocaleContext);
  if (!locale) throw new Error('useLocale은 I18nProvider 안에서만 쓸 수 있어요');
  return locale;
}

export function useMessages(): Messages {
  return MESSAGES[useLocale()];
}

export interface LocaleFormat {
  weekdayShort(iso: string): string;
  weekdayHeads: readonly string[];
  dateLabel(iso: string): string;
  fullDateLabel(iso: string): string;
  monthTitle(year: number, month: number): string;
  monthName(year: number, month: number): string;
}

export function useFormat(): LocaleFormat {
  const locale = useLocale();
  return useMemo(
    () => ({
      weekdayShort: (iso) => weekdayShort(iso, locale),
      weekdayHeads: weekdayHeads(locale),
      dateLabel: (iso) => dateLabel(iso, locale),
      fullDateLabel: (iso) => fullDateLabel(iso, locale),
      monthTitle: (year, month) => monthTitle(year, month, locale),
      monthName: (year, month) => monthName(year, month, locale),
    }),
    [locale],
  );
}

/** 지금 언어의 앱 안 주소. '/'는 en에서 '/en'이 된다 */
export function useLocalePath(): (path: string) => string {
  const locale = useLocale();
  return useMemo(() => (path: string) => localePath(locale, path), [locale]);
}
