// 이 브라우저가 남의 모임 링크로 들어온 적이 있는지 기억하는 표시. `event_created.came_from_link`(바이럴 지표) 판정에 쓴다.
// PostHog 익명 ID와 별개로 우리 쪽에서 판정해 광고 차단·PostHog 저장소 초기화와 무관하게 의미가 같게 한다.
// 편집 권한 키(`eonjedwae:<slug>`)와 다른 접두사라 "내 토큰 지우기"가 지우지 않는다.

const GUEST_KEY = 'eonjedwae.visited-as-guest';
const GUEST_MARK = '1';

export function markVisitedAsGuest(): void {
  try {
    window.localStorage.setItem(GUEST_KEY, GUEST_MARK);
  } catch {
    // 지표용 표시라 저장소가 막혀도 흐름에 영향이 없다
  }
}

export function hasVisitedAsGuest(): boolean {
  try {
    return window.localStorage.getItem(GUEST_KEY) === GUEST_MARK;
  } catch {
    return false;
  }
}
