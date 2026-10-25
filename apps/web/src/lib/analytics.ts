// 지표 이벤트 사전과 track(). 지금은 개발 모드 콘솔 로그만 남기는 no-op이고, PostHog 계획(P1)에서 실제 전송을 붙인다.
// 화면은 이 함수만 부르게 해 이벤트 이름·속성을 한 곳에서 타입으로 관리한다. 이름·제목·의견 본문은 속성에 넣지 않는다.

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
  feedback_sent: { event_slug: string | null };
}

export function track<K extends keyof AnalyticsEvents>(name: K, props: AnalyticsEvents[K]): void {
  if (process.env.NODE_ENV === 'development') console.debug('[analytics]', name, props);
}
