// 768px 이상(태블릿·PC) 여부 훅. Tailwind `md:`와 같은 `(width >= 48rem)` 조건으로 판정해 JS와 CSS가 갈라지지 않게 한다.
// 서버 렌더에서는 폰으로 가정한다(false).

import { useSyncExternalStore } from 'react';

const WIDE_QUERY = '(width >= 48rem)';

function subscribe(onChange: () => void) {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

export function useIsWide(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false,
  );
}
