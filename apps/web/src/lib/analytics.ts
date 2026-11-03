// 지표 이벤트 사전과 track(). 키가 있으면 PostHog로 보내고(초기화는 instrumentation-client.ts), 없으면 아무것도 보내지 않는다.
// 화면은 이 함수만 부르게 해 이벤트 이름·속성을 한 곳에서 타입으로 관리한다. 이름·제목·의견 본문은 속성에 넣지 않는다.
// PostHog는 첫 화면을 그린 뒤 늦게 불러오므로, 연결 전에 부른 이벤트는 큐에 쌓았다가 연결되면 순서대로 보낸다.

import { ANALYTICS_ENABLED } from '@/lib/env';

export interface AnalyticsEvents {
  create_step_viewed: { step: 'dates' | 'time' | 'share' };
  event_created: {
    event_slug: string;
    mode: 'time' | 'date';
    date_count: number;
    time_preset: 'evening' | 'day' | 'allday' | 'custom' | null;
    has_title: boolean;
    came_from_link: boolean;
  };
  share_clicked: { event_slug: string; method: 'web_share' | 'copy' };
  event_page_viewed: {
    event_slug: string;
    is_creator: boolean;
    has_local_response: boolean;
    respondent_count: number;
  };
  response_started: { event_slug: string; respondent_index: number };
  response_claimed: { event_slug: string; from: 'name_taken' | 'respondent_list' };
  paint_hint_shown: { event_slug: string; input: 'touch' | 'mouse' };
  first_drag_painted: { event_slug: string; input: 'touch' | 'mouse'; ms_since_start: number };
  result_viewed: { event_slug: string; respondent_count: number; has_full_overlap: boolean };
  save_failed: { event_slug: string; code: string };
  create_cta_clicked: { event_slug: string };
  feedback_sent: { event_slug: string | null };
}

type EventName = keyof AnalyticsEvents;
export type CaptureEvent = (name: EventName, props: AnalyticsEvents[EventName]) => void;

const SENT_PREFIX = 'eonjedwae:sent:';
/** PostHog를 끝내 못 불러와도(광고 차단 등) 큐가 끝없이 자라지 않게 하는 상한 */
export const MAX_PENDING_EVENTS = 50;

let capture: CaptureEvent | null = null;
const pendingEvents: Parameters<CaptureEvent>[] = [];

export function track<K extends EventName>(name: K, props: AnalyticsEvents[K]): void {
  if (process.env.NODE_ENV === 'development') console.debug('[analytics]', name, props);
  if (!ANALYTICS_ENABLED) return;
  if (capture) capture(name, props);
  else if (pendingEvents.length < MAX_PENDING_EVENTS) pendingEvents.push([name, props]);
}

/** PostHog 초기화가 끝나면 부른다. 이후 track()은 바로 보내고, 그동안 쌓인 이벤트는 순서대로 보낸다. */
export function connectAnalytics(next: CaptureEvent): void {
  capture = next;
  for (const [name, props] of pendingEvents.splice(0)) next(name, props);
}

/** sessionStorage가 막힌 브라우저에서도 이번 탭 안에서는 중복을 막는다. */
const sentInMemory = new Set<string>();

/**
 * "응답당 1회" 이벤트용. 이 탭 세션에서 (이벤트, 모임) 조합을 처음 보면 true를 돌려주고 기억한다.
 * 컴포넌트가 다시 마운트돼도(폰 탭 전환, 새로고침) 같은 세션이면 다시 보내지 않는다.
 */
export function onceFor(name: keyof AnalyticsEvents, slug: string): boolean {
  const key = `${SENT_PREFIX}${name}:${slug}`;
  if (sentInMemory.has(key)) return false;
  sentInMemory.add(key);
  try {
    if (window.sessionStorage.getItem(key)) return false;
    window.sessionStorage.setItem(key, '1');
  } catch {
    // 저장소를 못 쓰면 메모리 기록만으로 판단한다
  }
  return true;
}
