// PostHog 대시보드 "언제돼 MVP"와 인사이트 9개 정의. sync-dashboard.mjs가 이 정의대로 PostHog를 맞춘다.
// 원본은 vault 계획 문서 "대시보드 언제돼 MVP" 표이고, 이벤트·속성 이름은 apps/web/src/lib/analytics.ts와 같아야 한다.

export const DASHBOARD = {
  name: '언제돼 MVP',
  description:
    '기획 지표 4가지 + 리텐션·활성 사용자. scripts/posthog/insights.mjs로 관리하므로 인사이트를 고칠 때는 정의 파일을 바꿔 pnpm posthog:dashboard로 다시 맞춘다. 리텐션·활성 사용자는 로그인이 없어 하한값이다.',
};

/** 모든 인사이트 공통: 프로덕션 이벤트만 본다(프리뷰·로컬이 키를 갖게 되더라도 섞이지 않게). */
const PRODUCTION_ONLY = [
  { type: 'event', key: 'app_env', operator: 'exact', value: ['production'] },
];

const LAST_30_DAYS = { date_from: '-30d' };
const LAST_8_WEEKS = { date_from: '-8w' };

/** 활동으로 보는 이벤트. event_page_viewed는 돌아옴에서 뺀다(예전 링크를 다시 열어 보기로 부풀지 않게). */
const ACTIVE_EVENTS = ['event_created', 'event_page_viewed', 'response_started'];
const RETURNING_EVENTS = ['event_created', 'response_started'];

const eventProp = (key, value) => ({ type: 'event', key, operator: 'exact', value: [value] });

/** 여러 이벤트를 한 계열로 묶는다 — 모든 이벤트(event: null)에서 이름으로 거른다. */
const eventIn = (names) => ({
  type: 'hogql',
  key: `event in (${names.map((n) => `'${n}'`).join(', ')})`,
});

const events = (event, extra = {}) => ({ kind: 'EventsNode', event, name: event, ...extra });

const retentionEntity = (event) => ({ id: event, name: event, type: 'events', kind: 'EventsNode' });

const anyOfEventsEntity = (names) => ({
  id: null,
  name: names.join(' 또는 '),
  type: 'events',
  kind: 'EventsNode',
  properties: [eventIn(names)],
});

/** 계열·필터 공통값을 채운 InsightVizNode. */
const viz = (source) => ({
  kind: 'InsightVizNode',
  source: { properties: PRODUCTION_ONLY, filterTestAccounts: true, ...source },
});

export const INSIGHTS = [
  {
    name: '하루 모임 수',
    description:
      'event_created 일별 합계, 시간/날짜 모드별. DB 기준값은 supabase/queries/metrics.sql',
    query: viz({
      kind: 'TrendsQuery',
      series: [events('event_created', { math: 'total' })],
      interval: 'day',
      dateRange: LAST_30_DAYS,
      breakdownFilter: { breakdown: 'mode', breakdown_type: 'event' },
      trendsFilter: { display: 'ActionsBar' },
    }),
  },
  {
    name: '모임당 응답자 수',
    description:
      '최근 30일 response_started를 모임(event_slug)별로 센 분포. 응답자가 0명인 모임은 빠진다 — 0명 포함 값은 metrics.sql',
    query: {
      kind: 'DataVisualizationNode',
      source: {
        kind: 'HogQLQuery',
        query: `select
  count() as moims,
  round(avg(c), 1) as avg_respondents,
  median(c) as median_respondents,
  countIf(c = 1) as r_1,
  countIf(c between 2 and 3) as r_2_3,
  countIf(c between 4 and 5) as r_4_5,
  countIf(c between 6 and 10) as r_6_10,
  countIf(c > 10) as r_11_plus
from (
  select properties.event_slug as slug, count() as c
  from events
  where event = 'response_started' and {filters}
  group by slug
)`,
        filters: { properties: PRODUCTION_ONLY, filterTestAccounts: true, dateRange: LAST_30_DAYS },
      },
      display: 'ActionsTable',
    },
  },
  {
    name: '생성 퍼널',
    description: '날짜 → 시간 → 만들기 → 공유, 같은 사람 1시간 안',
    query: viz({
      kind: 'FunnelsQuery',
      series: [
        events('create_step_viewed', {
          custom_name: '날짜 단계',
          properties: [eventProp('step', 'dates')],
        }),
        events('create_step_viewed', {
          custom_name: '시간 단계',
          properties: [eventProp('step', 'time')],
        }),
        events('event_created'),
        events('share_clicked'),
      ],
      dateRange: LAST_30_DAYS,
      funnelsFilter: { funnelWindowInterval: 1, funnelWindowIntervalUnit: 'hour' },
    }),
  },
  {
    name: '참여 퍼널',
    description:
      '링크로 처음 온 사람(만든 사람 아님, 이 브라우저 응답 없음) → 참여 → 첫 드래그 칠하기, 사람 기준 1시간 안. 결과 보기(result_viewed)는 PC에서 결과가 처음부터 보여 참여보다 먼저 나가므로 단계에서 뺐다',
    query: viz({
      kind: 'FunnelsQuery',
      series: [
        events('event_page_viewed', {
          custom_name: '손님으로 모임 열기',
          properties: [eventProp('is_creator', 'false'), eventProp('has_local_response', 'false')],
        }),
        events('response_started'),
        events('first_drag_painted'),
      ],
      dateRange: LAST_30_DAYS,
      funnelsFilter: { funnelWindowInterval: 1, funnelWindowIntervalUnit: 'hour' },
    }),
  },
  {
    name: '링크 → 직접 만들기',
    description: '주별 만든 모임 중 링크로 먼저 와 본 브라우저(came_from_link)가 만든 비율',
    query: viz({
      kind: 'TrendsQuery',
      series: [
        events('event_created', {
          custom_name: '링크로 왔던 사람',
          properties: [eventProp('came_from_link', 'true')],
        }),
        events('event_created', { custom_name: '전체' }),
      ],
      interval: 'week',
      dateRange: LAST_8_WEEKS,
      trendsFilter: {
        formulaNodes: [{ formula: 'A / B', custom_name: '링크로 왔던 사람 비율' }],
        aggregationAxisFormat: 'percentage_scaled',
      },
    }),
  },
  {
    name: '꾹 누르기 막힘',
    description:
      '짧게 탭해 안내가 뜬 응답 비율(paint_hint_shown ÷ response_started), 입력 방식별. 분모는 입력 방식을 모르는 전체 응답 수',
    query: viz({
      kind: 'TrendsQuery',
      series: [
        events('paint_hint_shown', {
          custom_name: '안내(터치)',
          properties: [eventProp('input', 'touch')],
        }),
        events('paint_hint_shown', {
          custom_name: '안내(마우스)',
          properties: [eventProp('input', 'mouse')],
        }),
        events('response_started'),
      ],
      interval: 'week',
      dateRange: LAST_8_WEEKS,
      trendsFilter: {
        formulaNodes: [
          { formula: 'A / C', custom_name: '터치' },
          { formula: 'B / C', custom_name: '마우스' },
        ],
        aggregationAxisFormat: 'percentage_scaled',
      },
    }),
  },
  {
    name: '주간 리텐션',
    description:
      '모임을 만들거나 열어 본 첫 주 → 이후 주에 다시 만들거나 참여했는가(다시 열어 보기만은 제외). 익명 ID 기준이라 하한값',
    query: viz({
      kind: 'RetentionQuery',
      dateRange: LAST_8_WEEKS,
      retentionFilter: {
        period: 'Week',
        totalIntervals: 8,
        retentionType: 'retention_first_time',
        targetEntity: anyOfEventsEntity(['event_created', 'event_page_viewed']),
        returningEntity: anyOfEventsEntity(RETURNING_EVENTS),
      },
    }),
  },
  {
    name: '만든 사람 리텐션',
    description: '처음 모임을 만든 주 → 이후 주에 다시 모임을 만들었는가. 익명 ID 기준이라 하한값',
    query: viz({
      kind: 'RetentionQuery',
      dateRange: LAST_8_WEEKS,
      retentionFilter: {
        period: 'Week',
        totalIntervals: 8,
        retentionType: 'retention_first_time',
        targetEntity: retentionEntity('event_created'),
        returningEntity: retentionEntity('event_created'),
      },
    }),
  },
  {
    name: '활성 사용자',
    description: `${ACTIVE_EVENTS.join('·')} 중 하나라도 한 고유 사용자, DAU와 WAU. 목표 DAU 10명. 익명 ID 기준이라 하한값`,
    query: viz({
      kind: 'TrendsQuery',
      series: [
        {
          kind: 'EventsNode',
          event: null,
          custom_name: 'DAU',
          math: 'dau',
          properties: [eventIn(ACTIVE_EVENTS)],
        },
        {
          kind: 'EventsNode',
          event: null,
          custom_name: 'WAU',
          math: 'weekly_active',
          properties: [eventIn(ACTIVE_EVENTS)],
        },
      ],
      interval: 'day',
      dateRange: LAST_30_DAYS,
      trendsFilter: { goalLines: [{ label: '목표 DAU', value: 10 }] },
    }),
  },
];
