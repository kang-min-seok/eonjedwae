// 브라우저용 supabase-js 데이터 클라이언트를 한 번만 만들어 돌려준다. 목 모드면 요청을 MSW worker 준비 뒤로 미룬다.
// 처음 쓸 때 만드는 이유: 환경 변수가 없는 빌드(CI)에서 모듈을 불러오기만 해도 createClient가 키 없음 오류를 내지 않게.

import { createDataClient } from '@eonjedwae/data';
import type { DataClient } from '@eonjedwae/data';
import { API_MOCKING, SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/env';

let client: DataClient | null = null;

/** 목 모드면 worker 준비 뒤에 보낸다. env 비교가 빌드 상수로 접혀(next.config env) 프로덕션에는 목 import가 빠진다. */
const fetchAfterMocking: typeof fetch = async (input, init) => {
  if (process.env.NEXT_PUBLIC_API_MOCKING === 'enabled') {
    const { ensureMocking } = await import('@/mocks/start');
    await ensureMocking();
  }
  return fetch(input, init);
};

export function getDataClient(): DataClient {
  client ??= createDataClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    API_MOCKING ? fetchAfterMocking : undefined,
  );
  return client;
}
