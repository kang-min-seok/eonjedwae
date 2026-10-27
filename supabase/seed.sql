-- 로컬 개발용 시드: MSW 목 시나리오(packages/data/src/mocks/fixtures.ts)와 같은 모임 4개.
-- 날짜는 오늘(KST) 기준 상대값이라 언제 db:reset 해도 선택 가능·만료 상태가 목과 같게 나온다. 토큰 원문은 'fixture-token-<event>-<n>'.

-- 날짜순번 × 48 + 칸번호. spans는 (날짜순번, 시작 시, 끝 시) — 끝 시는 포함하지 않는다
create function pg_temp.hour_slots(spans integer[][])
returns integer[]
language sql
as $$
  select coalesce(array_agg(spans[i][1] * 48 + s order by spans[i][1] * 48 + s), '{}')
  from generate_subscripts(spans, 1) as i,
       generate_series(spans[i][2] * 2, spans[i][3] * 2 - 1) as s;
$$;

create function pg_temp.day_range(start_offset integer, day_count integer)
returns date[]
language sql
as $$
  select array_agg(private.today_kst() + start_offset + i order by i)
  from generate_series(0, day_count - 1) as i;
$$;

insert into public.events (id, slug, title, mode, dates, start_slot, end_slot, last_date)
select id, slug, title, mode, dates, start_slot, end_slot, dates[cardinality(dates)]
from (values
  ('00000000-0000-4000-8000-000000000001'::uuid, 'three333', '동기 저녁 모임', 'time',
   pg_temp.day_range(0, 7), 18::smallint, 48::smallint),
  ('00000000-0000-4000-8000-000000000002'::uuid, 'dates222', '1박 2일 여행', 'date',
   pg_temp.day_range(1, 14), null, null),
  ('00000000-0000-4000-8000-000000000003'::uuid, 'fifty555', '동아리 정기 모임', 'time',
   pg_temp.day_range(1, 7), 18::smallint, 48::smallint),
  ('00000000-0000-4000-8000-000000000004'::uuid, 'expired9', '지난달 회식', 'time',
   pg_temp.day_range(-42, 3), 18::smallint, 48::smallint)
) as v (id, slug, title, mode, dates, start_slot, end_slot);

insert into public.responses (event_id, name, edit_token_hash, slots)
values
  ('00000000-0000-4000-8000-000000000001', '지민',
   private.hash_token('fixture-token-event-three-1'),
   pg_temp.hour_slots('{{0,18,23},{1,19,22},{3,9,12},{3,18,24},{5,10,22},{6,14,20}}')),
  ('00000000-0000-4000-8000-000000000001', '서연',
   private.hash_token('fixture-token-event-three-2'),
   pg_temp.hour_slots('{{0,19,24},{2,18,21},{3,20,24},{5,12,18},{6,9,24}}')),
  ('00000000-0000-4000-8000-000000000001', '현우',
   private.hash_token('fixture-token-event-three-3'),
   pg_temp.hour_slots('{{0,18,21},{1,20,24},{3,18,23},{4,19,22},{6,15,22}}')),
  ('00000000-0000-4000-8000-000000000002', '도윤',
   private.hash_token('fixture-token-event-date-1'), '{0,1,5,6,12}'),
  ('00000000-0000-4000-8000-000000000002', '하은',
   private.hash_token('fixture-token-event-date-2'), '{1,5,6,7}'),
  ('00000000-0000-4000-8000-000000000002', '준서',
   private.hash_token('fixture-token-event-date-3'), '{5,6,12,13}'),
  ('00000000-0000-4000-8000-000000000004', '민준',
   private.hash_token('fixture-token-event-expired-1'),
   pg_temp.hour_slots('{{0,19,22}}'));

-- 50명이 찬 모임: 참여자 i는 (i - 1) % 7번째 날 19~22시
insert into public.responses (event_id, name, edit_token_hash, slots)
select '00000000-0000-4000-8000-000000000003', '참여자' || i,
       private.hash_token('fixture-token-event-full-' || i),
       pg_temp.hour_slots(array[array[(i - 1) % 7, 19, 22]])
from generate_series(1, 50) as i;
