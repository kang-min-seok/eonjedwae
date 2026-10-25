// 화면 폭 미디어 쿼리 훅. Tailwind 브레이크포인트와 같은 `(width >= …rem)` 조건으로 판정해 JS와 CSS가 갈라지지 않게 한다.
// 768px 이상(md)은 결과를 좌우로 나란히, 1024px 이상(lg)은 그리드에 7일씩 보여 준다. 서버 렌더에서는 폰으로 가정한다(false).

import { useSyncExternalStore } from 'react';

const WIDE_QUERY = '(width >= 48rem)';
const LARGE_QUERY = '(width >= 64rem)';

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function useIsWide(): boolean {
  return useMediaQuery(WIDE_QUERY);
}

export function useIsLarge(): boolean {
  return useMediaQuery(LARGE_QUERY);
}
