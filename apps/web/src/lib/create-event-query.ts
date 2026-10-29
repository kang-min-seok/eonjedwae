// 모임 만들기 mutation 훅. 홈(①②)에서만 쓴다.
// supabase-js(~70KiB)는 "링크 만들기"를 누를 때 동적으로 불러와, 홈 첫 로드 번들에 데이터 계층이 실리지 않게 한다.

import type { CreateEventInput } from '@eonjedwae/data';
import { useMutation } from '@tanstack/react-query';

async function createEventLazily(input: CreateEventInput): Promise<string> {
  const [{ createEvent }, { getDataClient }] = await Promise.all([
    import('@eonjedwae/data'),
    import('@/lib/data-client'),
  ]);
  return createEvent(getDataClient(), input);
}

export function useCreateEvent() {
  return useMutation({ mutationFn: createEventLazily });
}
