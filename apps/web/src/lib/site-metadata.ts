// 서비스 전체에 공통인 링크 미리보기·검색 값. 레이아웃과 홈, 모임 페이지가 같이 쓴다.
// 브랜드·제목·설명은 언어 사전(site)에서 오고, 여기서는 언어별로 조합만 한다.
// 하위 페이지의 openGraph는 레이아웃 것과 합쳐지지 않고 통째로 바뀌므로, 모임 페이지도 openGraphBase를 펼쳐 넣는다.

import { LOCALES, OPEN_GRAPH_LOCALE, TITLE_SEPARATOR } from '@/lib/i18n/config';
import type { Locale } from '@/lib/i18n/config';
import { MESSAGES } from '@/lib/i18n/messages';
import { localePath } from '@/lib/i18n/paths';

/** 배포 주소. sitemap·robots·metadataBase가 절대 URL로 쓴다 */
export const SITE_URL = 'https://eonjedwae-alpha.vercel.app';

/** 서비스 대표 이미지(1200×630). 홈과 없는 모임의 미리보기가 쓴다 */
export const HOME_IMAGE_SIZE = { width: 1200, height: 630 } as const;
export const HOME_IMAGE_TYPE = 'image/png';

export function homeImagePath(locale: Locale): string {
  return `/og/home-${locale}.png`;
}

/** 홈 제목. 검색어("모임 시간 정하기", "find a time to meet")가 들어가게 서비스 이름 뒤에 한 줄 설명을 붙인다 */
export function siteTitle(locale: Locale): string {
  const { brand, tagline } = MESSAGES[locale].site;
  return `${brand}${TITLE_SEPARATOR}${tagline}`;
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

export function openGraphBase(locale: Locale) {
  return {
    siteName: MESSAGES[locale].site.brand,
    locale: OPEN_GRAPH_LOCALE[locale],
    alternateLocale: LOCALES.filter((other) => other !== locale).map(
      (other) => OPEN_GRAPH_LOCALE[other],
    ),
    type: 'website',
  } as const;
}

export function homeImage(locale: Locale) {
  return {
    url: homeImagePath(locale),
    ...HOME_IMAGE_SIZE,
    type: HOME_IMAGE_TYPE,
    alt: siteTitle(locale),
  };
}

const PRICE_CURRENCY: Record<Locale, string> = { ko: 'KRW', en: 'USD' };

/** 홈 구조화 데이터(schema.org WebApplication). alternateName에 다른 언어 브랜드를 넣어 같은 서비스로 묶이게 한다 */
export function siteJsonLd(locale: Locale) {
  const { brand, description } = MESSAGES[locale].site;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: brand,
    alternateName: LOCALES.filter((other) => other !== locale).map(
      (other) => MESSAGES[other].site.brand,
    ),
    url: absoluteUrl(localePath(locale, '/')),
    description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    inLanguage: locale,
    offers: { '@type': 'Offer', price: 0, priceCurrency: PRICE_CURRENCY[locale] },
  };
}
