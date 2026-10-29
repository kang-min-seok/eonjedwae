// 요청 주소 + Accept-Language → proxy가 할 일(통과·리다이렉트·rewrite). NextResponse를 모르는 순수 함수라 테스트로 고정한다.
// 명시 주소가 헤더보다 우선한다(`/en`은 언제나 영어). `/ko*`는 중복 색인을 막으려 접두사를 지운 주소로 합치고,
// 헤더가 영어인 사람만 홈 `/`에서 `/en`으로 보낸다(헤더 없는 크롤러는 `/`에 머문다). 나머지는 주소를 그대로 두고 내부 `/<locale>/…`로 rewrite한다.

import { DEFAULT_LOCALE, hasLocale, HOME_PATHS } from '@/lib/i18n/config';
import type { Locale } from '@/lib/i18n/config';
import { negotiateLocale } from '@/lib/i18n/negotiate';

const PERMANENT_REDIRECT = 308;
const TEMPORARY_REDIRECT = 307;
const ROOT = '/';

export type LocaleRoute =
  | {
      kind: 'redirect';
      status: typeof PERMANENT_REDIRECT | typeof TEMPORARY_REDIRECT;
      location: string;
      varyByLanguage: boolean;
    }
  | { kind: 'pass'; locale: Locale }
  | { kind: 'rewrite'; locale: Locale; destination: string };

/** '/en/e/x' → 'en', '/enx' → null */
function prefixLocale(pathname: string): Locale | null {
  const segment = pathname.split('/')[1] ?? '';
  return hasLocale(segment) ? segment : null;
}

function withoutPrefix(pathname: string, locale: Locale): string {
  return pathname.slice(locale.length + 1) || ROOT;
}

export function resolveLocaleRoute(
  pathname: string,
  search: string,
  acceptLanguage: string | null,
): LocaleRoute {
  const prefixed = prefixLocale(pathname);
  if (prefixed === DEFAULT_LOCALE) {
    return {
      kind: 'redirect',
      status: PERMANENT_REDIRECT,
      location: `${withoutPrefix(pathname, prefixed)}${search}`,
      varyByLanguage: false,
    };
  }
  if (prefixed) return { kind: 'pass', locale: prefixed };

  const locale = negotiateLocale(acceptLanguage);
  if (pathname === ROOT && locale !== DEFAULT_LOCALE) {
    return {
      kind: 'redirect',
      status: TEMPORARY_REDIRECT,
      location: `${HOME_PATHS[locale]}${search}`,
      varyByLanguage: true,
    };
  }
  const destination = pathname === ROOT ? `/${locale}` : `/${locale}${pathname}`;
  return { kind: 'rewrite', locale, destination: `${destination}${search}` };
}
