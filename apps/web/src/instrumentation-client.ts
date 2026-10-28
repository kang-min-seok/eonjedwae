// 브라우저에서 앱이 인터랙티브해지기 전에 한 번 실행되는 진입점. PostHog를 명시 이벤트만 받도록 초기화한다.
// 키가 없거나 목 모드면 초기화하지 않아 track()이 아무것도 보내지 않는다. 자동 수집·세션 녹화·설문은 모두 끈다.

import posthog from 'posthog-js';
import { ANALYTICS_ENABLED, APP_ENV, POSTHOG_KEY } from '@/lib/env';

if (ANALYTICS_ENABLED) {
  posthog.init(POSTHOG_KEY, {
    // next.config.ts rewrites로 같은 출처를 거쳐 광고 차단기에 덜 막히게 한다
    api_host: '/ingest',
    ui_host: 'https://us.posthog.com',
    autocapture: false,
    // 페이지뷰 대신 화면별 명시 이벤트를 쓴다
    capture_pageview: false,
    capture_pageleave: false,
    disable_session_recording: true,
    disable_surveys: true,
    // "링크로 왔던 사람이 나중에 만드는가"를 재려면 방문 사이에 같은 익명 ID가 남아야 한다
    persistence: 'localStorage',
    person_profiles: 'identified_only',
    loaded: (instance) => {
      if (process.env.NODE_ENV === 'development') instance.debug();
    },
  });
  posthog.register({ app_env: APP_ENV });
}
