// 검색엔진에 알리는 sitemap.xml. 모임 페이지(/e/…)는 링크를 받은 사람만 쓰는 곳이라 서비스 첫 화면만 올린다.

import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-metadata';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, changeFrequency: 'monthly', priority: 1 }];
}
