// 언어별 앱 안 주소. ko는 접두사 없이, 그 밖의 언어는 `/<locale>`을 앞에 붙인다.
// 공유 링크만은 받는 사람마다 자기 언어로 열리게 언제나 언어 없는 주소를 쓴다(shareEventPath).

import { DEFAULT_LOCALE } from '@/lib/i18n/config';
import type { Locale } from '@/lib/i18n/config';

/** 홈 주소 뒤에 바로 붙는 검색·해시 표시. '/?step=time'은 '/en?step=time'이 된다 */
const ROOT_SUFFIX = /^\/(?=$|[?#])/;

/** localePath('en', '/?step=time') → '/en?step=time' */
export function localePath(locale: Locale, path: string): string {
  if (locale === DEFAULT_LOCALE) return path;
  const prefix = `/${locale}`;
  return ROOT_SUFFIX.test(path) ? `${prefix}${path.slice(1)}` : `${prefix}${path}`;
}

export function eventPath(slug: string): string {
  return `/e/${slug}`;
}

/** 단톡방에 보내는 모임 주소. 언어를 넣지 않는다 */
export function shareEventPath(slug: string): string {
  return eventPath(slug);
}
