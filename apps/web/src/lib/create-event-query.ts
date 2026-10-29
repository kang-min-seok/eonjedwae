// 모임 만들기 mutation 훅. 홈(①②)에서만 쓴다.
// supabase-js(~70KiB)는 동적으로 불러와 홈 첫 로드 번들에 데이터 계층이 실리지 않게 하고, 시간 단계에서 미리 받아 둔다.

import type { CreateEventInput } from '@eonjedwae/data';
import { useMutation } from '@tanstack/react-query';

function loadDataLayer() {
  return Promise.all([import('@eonjedwae/data'), import('@/lib/data-client')]);
}

/** 시간 단계에 들어오면 부른다 — "링크 만들기"를 누를 때 청크를 기다리지 않게. 실패하면 제출 때 다시 받는다. */
export function preloadCreateEvent(): void {
  loadDataLayer().catch(() => {});
}

async function createEventLazily(input: CreateEventInput): Promise<string> {
  const [{ createEvent }, { getDataClient }] = await loadDataLayer();
  return createEvent(getDataClient(), input);
}

export function useCreateEvent() {
  return useMutation({ mutationFn: createEventLazily });
}
