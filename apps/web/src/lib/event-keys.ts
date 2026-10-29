// 모임 조회의 TanStack Query 캐시 키. 클라이언트 훅(queries.ts)과 서버에서 캐시를 심는 컴포넌트가 같은 키를 쓴다.
// 서버 컴포넌트가 훅 모듈(supabase-js 의존)을 끌고 오지 않도록 키 정의만 따로 둔다.

export const eventKeys = {
  detail: (slug: string) => ['event', slug] as const,
};
