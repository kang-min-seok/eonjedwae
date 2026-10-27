-- save_slots: 덮어쓰기·정렬·중복 제거·updated_at 갱신, 틀린 토큰, 모임 범위 밖 칸(시간·날짜 모드), 빈 배열, 만료.

begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

-- 시간 모드: 날짜 2개, 18:00(36) ~ 22:00(44)
create temp table time_ev as
select public.create_event(
  '칠하기', 'time', array[private.today_kst(), private.today_kst() + 1], 36, 44
) as slug;
create temp table time_cred as
select * from public.join_event((select slug from time_ev), '현우');
create temp table before_save as
select updated_at from public.responses where id = (select response_id from time_cred);

create function pg_temp.save(p_slots integer[])
returns timestamptz
language sql
as $$
  select public.save_slots(
    (select response_id from time_cred), (select token from time_cred), p_slots);
$$;

create temp table saved as select pg_temp.save('{85,36,85,43}') as updated_at;

select is(
  (select slots from public.responses where id = (select response_id from time_cred)),
  '{36,43,85}'::integer[], '정렬·중복 제거해 저장'
);
select is(
  (select updated_at from saved),
  (select updated_at from public.responses where id = (select response_id from time_cred)),
  '저장된 updated_at을 돌려준다'
);
select cmp_ok(
  (select updated_at from saved), '>', (select updated_at from before_save), 'updated_at 갱신'
);

select lives_ok($$ select pg_temp.save('{40}') $$, '덮어쓰기');
select is(
  (select slots from public.responses where id = (select response_id from time_cred)),
  '{40}'::integer[], '이전 칸은 남지 않는다'
);
select lives_ok($$ select pg_temp.save('{}') $$, '빈 배열 허용');

select throws_ok(
  format($$ select public.save_slots(%L, 'wrong', '{36}') $$, (select response_id from time_cred)),
  'P0001', 'BAD_TOKEN', '틀린 토큰'
);
select throws_ok(
  $$ select public.save_slots(gen_random_uuid(), 'wrong', '{36}') $$,
  'P0001', 'BAD_TOKEN', '없는 응답'
);
select throws_ok($$ select pg_temp.save('{35}') $$, 'P0001', 'INVALID_INPUT', '시간 범위 앞');
select throws_ok($$ select pg_temp.save('{44}') $$, 'P0001', 'INVALID_INPUT', '시간 범위 끝(미포함)');
select throws_ok($$ select pg_temp.save('{132}') $$, 'P0001', 'INVALID_INPUT', '날짜 순번 밖');
select throws_ok($$ select pg_temp.save('{-1}') $$, 'P0001', 'INVALID_INPUT', '음수');

-- 날짜만 모드: 날짜 3개 → 0~2
create temp table date_ev as
select public.create_event(
  '여행', 'date', array[private.today_kst(), private.today_kst() + 1, private.today_kst() + 2]
) as slug;
create temp table date_cred as
select * from public.join_event((select slug from date_ev), '도윤');
select throws_ok(
  format($$ select public.save_slots(%L, %L, '{0,3}') $$,
    (select response_id from date_cred), (select token from date_cred)),
  'P0001', 'INVALID_INPUT', '날짜만 모드는 날짜 수 밖 거절'
);

-- 만료
update public.events
set dates = array[private.today_kst() - 31], last_date = private.today_kst() - 31
where slug = (select slug from date_ev);
select throws_ok(
  format($$ select public.save_slots(%L, %L, '{0}') $$,
    (select response_id from date_cred), (select token from date_cred)),
  'P0001', 'EXPIRED', '만료된 모임'
);

select * from finish();
rollback;
