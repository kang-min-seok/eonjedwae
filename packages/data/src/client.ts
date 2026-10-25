// supabase-js 클라이언트 생성. 로그인이 없으므로 순정 createClient에 auth 세션 저장·갱신을 끈다.
// @supabase/ssr를 쓰지 않는 것은 쿠키 세션이 필요 없고 제네릭 불일치 함정을 피하기 위해서다.

import { createClient } from '@supabase/supabase-js';
import type { Database } from '#database.types';

/** fetch를 바꿔 끼우면(목 모드에서 worker 준비 대기 등) 모든 요청이 그 함수를 거친다. */
export function createDataClient(url: string, anonKey: string, fetchImpl?: typeof fetch) {
  return createClient<Database>(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    ...(fetchImpl ? { global: { fetch: fetchImpl } } : {}),
  });
}

export type DataClient = ReturnType<typeof createDataClient>;
