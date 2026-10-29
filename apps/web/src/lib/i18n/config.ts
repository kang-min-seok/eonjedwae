// 지원 언어와 언어별 고정 값. 언어 결정(proxy)·경로·메타데이터가 같은 표를 본다.
// ko는 주소에 언어가 없는 기본 언어이고, en만 `/en` 접두사를 갖는다(홈 색인용). 모임 링크는 언어 없이 공유한다.

export const LOCALES = ['ko', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

/** Accept-Language가 없을 때(봇·미리보기·Googlebot) — 서비스 주 언어 */
export const DEFAULT_LOCALE: Locale = 'ko';
/** Accept-Language는 있는데 지원 언어가 없을 때 — 한국어보다 읽힐 확률이 높다 */
export const FALLBACK_LOCALE: Locale = 'en';

export function hasLocale(value: string): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

export const OPEN_GRAPH_LOCALE: Record<Locale, string> = { ko: 'ko_KR', en: 'en_US' };

/** 탭 제목의 브랜드와 설명 사이 구분자. 홈 제목과 모임 미리보기 대체 텍스트가 같이 쓴다 */
export const TITLE_SEPARATOR = ' — ';

/** 홈 공개 주소. 각 언어 홈의 canonical이다 */
export const HOME_PATHS: Record<Locale, string> = { ko: '/', en: '/en' };

/** 홈 두 벌을 서로 알리는 hreflang 묶음. 지원하지 않는 언어 사용자는 en으로 보낸다(FALLBACK_LOCALE과 같은 판단) */
export const HREFLANG_ALTERNATES = {
  ko: HOME_PATHS.ko,
  en: HOME_PATHS.en,
  'x-default': HOME_PATHS[FALLBACK_LOCALE],
} as const;
