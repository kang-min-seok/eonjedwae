// ① ② 모임 만들기 페이지(홈). 단계를 검색 파라미터로 읽는 클라이언트 흐름을 Suspense로 감싼다.
// Cache Components에서 useSearchParams는 Suspense 안에 있어야 나머지 껍데기를 미리 렌더할 수 있다.
// fallback은 날짜 단계 머리말을 그대로 그려 첫 HTML에 제목·안내문(LCP 요소)이 실리게 한다. 첫 진입은 늘 날짜 단계다.

import { Suspense } from 'react';
import { CreateFlow } from '@/components/create/create-flow';
import { DatesStepShell } from '@/components/create/dates-step-shell';

export default function Home() {
  return (
    <Suspense
      fallback={
        <DatesStepShell busy>
          <p className="py-16 text-center text-[15px] text-muted">달력을 준비하고 있어요…</p>
        </DatesStepShell>
      }
    >
      <CreateFlow />
    </Suspense>
  );
}
