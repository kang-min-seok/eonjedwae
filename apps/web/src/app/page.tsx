// ① ② 모임 만들기 페이지(홈). 단계를 검색 파라미터로 읽는 클라이언트 흐름을 Suspense로 감싼다.
// Cache Components에서 useSearchParams는 Suspense 안에 있어야 나머지 껍데기를 미리 렌더할 수 있다.

import { Suspense } from 'react';
import { CreateFlow } from '@/components/create/create-flow';

export default function Home() {
  return (
    <Suspense>
      <CreateFlow />
    </Suspense>
  );
}
