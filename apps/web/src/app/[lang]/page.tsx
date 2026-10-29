// ① ② 모임 만들기 페이지(홈). 단계를 검색 파라미터로 읽는 클라이언트 흐름을 Suspense로 감싼다.
// Cache Components에서 useSearchParams는 Suspense 안에 있어야 나머지 껍데기를 미리 렌더할 수 있다.
// fallback은 날짜 단계 머리말을 그대로 그려 첫 HTML에 제목·안내문(LCP 요소)이 실리게 한다. 첫 진입은 늘 날짜 단계다.
// 검색용 대표 주소(canonical)·언어별 주소(hreflang)와 구조화 데이터(JSON-LD)는 홈에만 둔다 — 레이아웃에 두면 모임 페이지까지 물려받는다.
// 홈은 언어마다 주소가 따로 있어(`/`, `/en`) canonical은 각자 자기 주소이고, hreflang 묶음으로 서로를 알린다.

import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CreateFlow } from '@/components/create/create-flow';
import { DatesStepShell } from '@/components/create/dates-step-shell';
import { HOME_PATHS, HREFLANG_ALTERNATES } from '@/lib/i18n/config';
import { getLocale, getMessages } from '@/lib/i18n/server';
import { siteJsonLd } from '@/lib/site-metadata';

export async function generateMetadata(): Promise<Metadata> {
  return {
    alternates: { canonical: HOME_PATHS[await getLocale()], languages: HREFLANG_ALTERNATES },
  };
}

/** JSON 안의 `<`를 이스케이프해 문자열이 script 태그를 닫지 못하게 한다 */
function jsonLdHtml(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export default async function Home() {
  const locale = await getLocale();
  const messages = await getMessages();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(siteJsonLd(locale)) }}
      />
      <Suspense
        fallback={
          <DatesStepShell busy>
            <p className="py-16 text-center text-[15px] text-muted">
              {messages.create.calendarLoading}
            </p>
          </DatesStepShell>
        }
      >
        <CreateFlow />
      </Suspense>
    </>
  );
}
