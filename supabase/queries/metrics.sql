-- 지표 교차 확인용 쿼리: 일별 모임 수(KST), 모임당 응답자 수 분포. Supabase SQL Editor에서 사람이 직접 돌린다(앱 코드와 무관).
-- PostHog 대시보드 "언제돼 MVP"의 같은 지표와 비교해 크게 다르면 광고 차단 등으로 이벤트가 빠지는지 의심한다.
--
-- 주의: 마지막 후보 날짜 + 30일이 지난 모임은 매일 04:00 KST pg_cron(cleanup_expired_events)이 지운다(응답도 cascade).
-- 그래서 오래된 날일수록 모임 수·응답자 수가 실제보다 적게 나온다. 최근 30일 안에서만 비교한다.

-- 1. 일별 모임 수 (KST 날짜, 최근 30일, 모임이 없는 날은 0)
with days as (
  select generate_series(
    (now() at time zone 'Asia/Seoul')::date - 29,
    (now() at time zone 'Asia/Seoul')::date,
    interval '1 day'
  )::date as day_kst
)
select
  d.day_kst,
  count(e.id)                                as events,
  count(e.id) filter (where e.mode = 'time') as time_mode,
  count(e.id) filter (where e.mode = 'date') as date_mode
from days as d
left join public.events as e
  on (e.created_at at time zone 'Asia/Seoul')::date = d.day_kst
group by d.day_kst
order by d.day_kst desc;

-- 2. 모임당 응답자 수 분포 (최근 30일에 만든 모임, 응답 0명 모임 포함)
-- PostHog 인사이트는 response_started가 있는 모임만 세므로 avg_excluding_zero·median_excluding_zero와 비교한다.
with per_event as (
  select e.id, count(r.id) as respondents
  from public.events as e
  left join public.responses as r on r.event_id = e.id
  where e.created_at >= now() - interval '30 days'
  group by e.id
)
select
  count(*)                                                       as events,
  round(avg(respondents), 1)                                     as avg_respondents,
  percentile_cont(0.5) within group (order by respondents)       as median_respondents,
  round(avg(respondents) filter (where respondents > 0), 1)      as avg_excluding_zero,
  percentile_cont(0.5) within group (order by respondents)
    filter (where respondents > 0)                               as median_excluding_zero,
  count(*) filter (where respondents = 0)                        as r_0,
  count(*) filter (where respondents = 1)                        as r_1,
  count(*) filter (where respondents between 2 and 3)            as r_2_3,
  count(*) filter (where respondents between 4 and 5)            as r_4_5,
  count(*) filter (where respondents between 6 and 10)           as r_6_10,
  count(*) filter (where respondents > 10)                       as r_11_plus
from per_event;
