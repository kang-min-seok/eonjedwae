-- claim_response: 이름으로 새 토큰을 받으면 이전 토큰은 BAD_TOKEN이 된다. 응답자의 최신 칸·updated_at을 같이 돌려준다. 없는 이름·모임·만료 오류.

begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

create temp table ev as
select public.create_event('가져오기 테스트', 'date', array[private.today_kst()]) as slug;
create temp table original as
select * from public.join_event((select slug from ev), '서연');
create temp table claimed as
select * from public.claim_response((select slug from ev), ' 서연 ');

select is(
  (select response_id from claimed), (select response_id from original), '같은 응답을 가져온다'
);
select isnt((select token from claimed), (select token from original), '새 토큰을 발급한다');
select lives_ok(
  format($$ select public.save_slots(%L, %L, '{0}') $$,
    (select response_id from claimed), (select token from claimed)),
  '새 토큰으로 저장된다'
);
select throws_ok(
  format($$ select public.save_slots(%L, %L, '{0}') $$,
    (select response_id from original), (select token from original)),
  'P0001', 'BAD_TOKEN', '이전 토큰은 무효'
);

-- 다른 기기에서 칠한 최신 칸을 같이 돌려준다
create temp table reclaimed as
select * from public.claim_response((select slug from ev), '서연');
select is((select slots from reclaimed), '{0}'::integer[], '저장된 최신 칸을 돌려준다');
select is(
  (select updated_at from reclaimed),
  (select updated_at from public.responses where id = (select response_id from original)),
  '저장된 updated_at을 돌려준다'
);
select throws_ok(
  format($$ select public.claim_response(%L, '없는이름') $$, (select slug from ev)),
  'P0001', 'NOT_FOUND', '없는 이름'
);
select throws_ok(
  $$ select public.claim_response('zzzzzzzz', '서연') $$,
  'P0001', 'EVENT_NOT_FOUND', '없는 slug'
);

insert into public.events (slug, title, mode, dates, last_date)
select 'expdxxxx', '지난 모임', 'date', array[private.today_kst() - 31], private.today_kst() - 31;
select throws_ok(
  $$ select public.claim_response('expdxxxx', '서연') $$,
  'P0001', 'EXPIRED', '만료된 모임'
);

select * from finish();
rollback;
