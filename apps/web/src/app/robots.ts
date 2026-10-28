// 검색엔진 크롤러 규칙(robots.txt). 링크 미리보기 봇도 이 규칙을 따르므로 모임 페이지를 막지 않고, sitemap 위치만 알린다.

import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-metadata';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
