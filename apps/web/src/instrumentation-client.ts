// 브라우저에서 앱이 인터랙티브해지기 전에 한 번 실행되는 진입점. PostHog를 명시 이벤트만 받도록 초기화한다.
// 키가 없거나 목 모드면 초기화하지 않아 track()이 아무것도 보내지 않는다. 자동 수집·세션 녹화·설문은 모두 끈다.
// posthog-js(~100KiB)가 첫 화면 대역폭·메인 스레드를 먹지 않도록, 페이지 load 뒤 한가할 때 동적으로 불러온다.

import { connectAnalytics } from '@/lib/analytics';
import { ANALYTICS_ENABLED, APP_ENV, POSTHOG_KEY } from '@/lib/env';

/** 브라우저가 계속 바빠도 이 시간 안에는 불러온다 */
const IDLE_TIMEOUT_MS = 3_000;

async function startPosthog() {
  const { default: posthog } = await import('posthog-js');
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
  // 언어별 지표를 나눠 보려고 페이지 언어(proxy가 정해 레이아웃이 <html lang>에 넣은 값)를 모든 이벤트에 붙인다
  posthog.register({ app_env: APP_ENV, locale: document.documentElement.lang });
  connectAnalytics((name, props) => posthog.capture(name, props));
}

function whenIdle(task: () => void) {
  if ('requestIdleCallback' in window)
    window.requestIdleCallback(task, { timeout: IDLE_TIMEOUT_MS });
  else setTimeout(task, 0);
}

function afterLoad(task: () => void) {
  if (document.readyState === 'complete') task();
  else window.addEventListener('load', task, { once: true });
}

if (ANALYTICS_ENABLED) {
  // 불러오기에 실패하면(광고 차단 등) 지표만 빠지고 화면은 그대로 동작한다
  afterLoad(() => whenIdle(() => void startPosthog().catch(() => {})));
}
