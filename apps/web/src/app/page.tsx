// ① ② 모임 만들기 페이지(홈). 단계를 검색 파라미터로 읽는 클라이언트 흐름을 Suspense로 감싼다.
// Cache Components에서 useSearchParams는 Suspense 안에 있어야 나머지 껍데기를 미리 렌더할 수 있다.
// fallback은 날짜 단계 머리말을 그대로 그려 첫 HTML에 제목·안내문(LCP 요소)이 실리게 한다. 첫 진입은 늘 날짜 단계다.
// 검색용 대표 주소(canonical)와 구조화 데이터(JSON-LD)는 홈에만 둔다 — 레이아웃에 두면 모임 페이지까지 물려받는다.

import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CreateFlow } from '@/components/create/create-flow';
import { DatesStepShell } from '@/components/create/dates-step-shell';
import { SITE_JSON_LD } from '@/lib/site-metadata';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

/** JSON 안의 `<`를 이스케이프해 문자열이 script 태그를 닫지 못하게 한다 */
const jsonLdHtml = JSON.stringify(SITE_JSON_LD).replace(/</g, '\\u003c');

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml }} />
      <Suspense
        fallback={
          <DatesStepShell busy>
            <p className="py-16 text-center text-[15px] text-muted">달력을 준비하고 있어요…</p>
          </DatesStepShell>
        }
      >
        <CreateFlow />
      </Suspense>
    </>
  );
}
