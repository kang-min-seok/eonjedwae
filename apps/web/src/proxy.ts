// 요청마다 언어를 정해 내부 `/[lang]/…` 경로로 넘기는 proxy. 판단은 resolveLocaleRoute(순수 함수)가 하고 여기서는 응답으로 옮기기만 한다.
// 렌더 중에 헤더를 읽으면 Cache Components 정적 껍데기가 깨지므로, 언어는 렌더 밖인 여기서 정한다.
// 같은 주소가 헤더에 따라 다른 문서를 내는 응답에는 Vary: Accept-Language를 붙여 중간 캐시가 섞지 않게 한다.
// 예전 주소(Vercel 기본 도메인)로 온 요청은 언어 판단 전에 같은 경로의 대표 주소로 영구 이동한다.

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { resolveLocaleRoute } from '@/lib/i18n/route';
import { legacyRedirectUrl } from '@/lib/site-url';

const VARY = 'Vary';
const CONTENT_LANGUAGE = 'Content-Language';
const ACCEPT_LANGUAGE = 'Accept-Language';
const PERMANENT_REDIRECT = 308;

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const legacy = legacyRedirectUrl(request.headers.get('host'), pathname, search);
  if (legacy) return NextResponse.redirect(legacy, PERMANENT_REDIRECT);

  const route = resolveLocaleRoute(pathname, search, request.headers.get(ACCEPT_LANGUAGE));

  if (route.kind === 'redirect') {
    const response = NextResponse.redirect(new URL(route.location, request.url), route.status);
    if (route.varyByLanguage) response.headers.set(VARY, ACCEPT_LANGUAGE);
    return response;
  }
  if (route.kind === 'pass') {
    const response = NextResponse.next();
    response.headers.set(CONTENT_LANGUAGE, route.locale);
    return response;
  }
  const response = NextResponse.rewrite(new URL(route.destination, request.url));
  response.headers.set(VARY, ACCEPT_LANGUAGE);
  response.headers.set(CONTENT_LANGUAGE, route.locale);
  return response;
}

export const config = {
  // Next 내부(_next), PostHog 프록시(/ingest), 확장자가 있는 정적·메타 파일(favicon.ico, icon.svg, robots.txt, sitemap.xml,
  // mockServiceWorker.js, google*.html, og/*.png 등)은 언어와 무관하므로 건너뛴다. 모임 slug에는 점이 없다.
  matcher: ['/((?!_next/|ingest(?:/|$)|.*\\.).*)'],
};
