// 꾹 누르기 안내를 익혔는지(첫 드래그 성공) 기억하는 저장소. 한 번 익히면 이 브라우저에서는 안내 카드를 다시 보이지 않는다.
// 편집 권한 키(`eonjedwae:<slug>`)와 섞이지 않게 다른 접두사를 쓴다 — "내 토큰 지우기"가 이 값까지 지우지 않게.

import { useSyncExternalStore } from 'react';

const LEARNED_KEY = 'eonjedwae.coach-learned';
const LEARNED_MARK = '1';

let memory: boolean | null = null;
const listeners = new Set<() => void>();

function read(): boolean {
  if (memory === null) {
    try {
      memory = window.localStorage.getItem(LEARNED_KEY) === LEARNED_MARK;
    } catch {
      memory = false;
    }
  }
  return memory;
}

export function markCoachLearned(): void {
  memory = true;
  try {
    window.localStorage.setItem(LEARNED_KEY, LEARNED_MARK);
  } catch {
    // 저장소가 막혀도 이번 탭에서는 다시 보이지 않는다
  }
  for (const listener of listeners) listener();
}

/** 서버 렌더에서는 익힌 것으로 보고 안내를 그리지 않는다(하이드레이션 뒤에 나타남). */
export function useCoachLearned(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read,
    () => true,
  );
}
