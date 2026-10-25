// 목 worker를 한 번만 시작하고 그 약속을 공유한다. 첫 데이터 요청과 목 배지가 같은 시작을 기다린다.
// 화면 렌더를 막지 않고 요청만 worker 준비 뒤로 미루려고 시작 지점을 데이터 클라이언트 쪽에 둔다.

import type { MockApi } from '@/mocks/browser';

let started: Promise<MockApi> | null = null;

export function ensureMocking(): Promise<MockApi> {
  started ??= import('@/mocks/browser').then(({ startMocking }) => startMocking());
  return started;
}

/** worker가 준비된 뒤에 보내는 fetch. 목 모드 데이터 클라이언트가 쓴다. */
export const fetchAfterMocking: typeof fetch = async (input, init) => {
  await ensureMocking();
  return fetch(input, init);
};
