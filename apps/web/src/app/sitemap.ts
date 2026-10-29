// 검색엔진에 알리는 sitemap.xml. 모임 페이지(/e/…)는 링크를 받은 사람만 쓰는 곳이라 서비스 첫 화면만 올린다.
// 홈은 언어마다 주소가 있어(`/`, `/en`) 두 항목 모두 같은 hreflang 묶음을 단다.

import type { MetadataRoute } from 'next';
import { HOME_PATHS, HREFLANG_ALTERNATES, LOCALES } from '@/lib/i18n/config';
import { absoluteUrl } from '@/lib/site-metadata';

const languages = Object.fromEntries(
  Object.entries(HREFLANG_ALTERNATES).map(([language, path]) => [language, absoluteUrl(path)]),
);

export default function sitemap(): MetadataRoute.Sitemap {
  return LOCALES.map((locale) => ({
    url: absoluteUrl(HOME_PATHS[locale]),
    changeFrequency: 'monthly',
    priority: 1,
    alternates: { languages },
  }));
}
