-- join_event: 토큰 발급(원문은 반환만, DB에는 해시), 이름 trim, 응답자 행(name·slots·updated_at) 반환, NAME_TAKEN·EVENT_FULL·EVENT_NOT_FOUND·EXPIRED·INVALID_INPUT.
-- 만료 모임은 함수로 만들 수 없어(지난 날짜 거절) 테이블에 직접 넣는다.

begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

create temp table ev as
select public.create_event('참여 테스트', 'date', array[private.today_kst()]) as slug;

create temp table joined as
select * from public.join_event((select slug from ev), '  지민 ');

select is(char_length((select token from joined)), 43, '토큰은 base64url 43자');
select is(
  (select name from public.responses where id = (select response_id from joined)),
  '지민', '이름은 trim해 저장'
);
select is(
  (select edit_token_hash from public.responses where id = (select response_id from joined)),
  private.hash_token((select token from joined)),
  'DB에는 토큰의 해시만 저장'
);
select isnt(
  (select edit_token_hash from public.responses where id = (select response_id from joined)),
  (select token from joined),
  '원문 토큰은 저장하지 않는다'
);
select is((select name from joined), '지민', '저장된 이름(trim)을 돌려준다');
select is((select slots from joined), '{}'::integer[], '새 응답의 칸은 비어 있다');
select is(
  (select updated_at from joined),
  (select updated_at from public.responses where id = (select response_id from joined)),
  '저장된 updated_at을 돌려준다'
);

select throws_ok(
  format($$ select public.join_event(%L, '지민') $$, (select slug from ev)),
  'P0001', 'NAME_TAKEN', '같은 이름'
);
select throws_ok(
  format($$ select public.join_event(%L, '   ') $$, (select slug from ev)),
  'P0001', 'INVALID_INPUT', '빈 이름'
);
select throws_ok(
  format($$ select public.join_event(%L, repeat('가', 13)) $$, (select slug from ev)),
  'P0001', 'INVALID_INPUT', '이름 13자'
);
select throws_ok(
  $$ select public.join_event('zzzzzzzz', '지민') $$,
  'P0001', 'EVENT_NOT_FOUND', '없는 slug'
);

-- 50명 채우기 (이미 1명)
select public.join_event((select slug from ev), '참여자' || i) from generate_series(2, 50) as i;
select throws_ok(
  format($$ select public.join_event(%L, '쉰한번째') $$, (select slug from ev)),
  'P0001', 'EVENT_FULL', '50명 찬 모임'
);

-- 만료: last_date + 31 = 오늘
insert into public.events (slug, title, mode, dates, last_date)
select 'expdxxxx', '지난 모임', 'date', array[private.today_kst() - 31], private.today_kst() - 31;
select throws_ok(
  $$ select public.join_event('expdxxxx', '민준') $$,
  'P0001', 'EXPIRED', '만료된 모임'
);

select * from finish();
rollback;
