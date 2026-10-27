-- create_event: 정규화(기본 제목, 날짜 정렬·중복 제거, last_date)와 입력 검증(INVALID_INPUT), slug 형식.
-- 날짜는 private.today_kst() 기준 상대값으로 만든다(고정 날짜 금지).

begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

create temp table today as select private.today_kst() as d;

-- 정상: 시간 모드, 빈 제목, 섞인 날짜
create temp table created as
select public.create_event(
  '  ', 'time',
  array[(select d + 3 from today), (select d from today), (select d + 3 from today)],
  18, 48
) as slug;

select matches(
  (select slug from created), '^[a-km-np-zA-HJ-NP-Z2-9]{8}$', 'slug는 헷갈리는 글자 없는 8자'
);
select is(
  (select title from public.events where slug = (select slug from created)),
  '우리 모임', '빈 제목은 기본 제목'
);
select is(
  (select dates from public.events where slug = (select slug from created)),
  array[(select d from today), (select d + 3 from today)],
  '날짜는 정렬·중복 제거'
);
select is(
  (select last_date from public.events where slug = (select slug from created)),
  (select d + 3 from today), 'last_date는 마지막 날짜'
);
create temp table created_date as
select public.create_event(' 저녁 ', 'date', array[(select d + 90 from today)]) as slug;
select is(
  (select title from public.events where slug = (select slug from created_date)),
  '저녁', '날짜만 모드, 90일 뒤까지 허용, 제목 trim'
);

-- 거절
select throws_ok(
  format($$ select public.create_event('x', 'date', array[%L::date]) $$, (select d - 1 from today)),
  'P0001', 'INVALID_INPUT', '지난 날짜'
);
select throws_ok(
  format($$ select public.create_event('x', 'date', array[%L::date]) $$, (select d + 91 from today)),
  'P0001', 'INVALID_INPUT', '90일 밖'
);
select throws_ok(
  format($$ select public.create_event('x', 'date', %L::date[]) $$,
    (select array_agg(d + i) from today, generate_series(0, 31) as i)),
  'P0001', 'INVALID_INPUT', '날짜 32개'
);
select throws_ok(
  $$ select public.create_event('x', 'date', '{}') $$,
  'P0001', 'INVALID_INPUT', '날짜 0개'
);
select throws_ok(
  format($$ select public.create_event('x', 'time', array[%L::date], 18, 19) $$, (select d from today)),
  'P0001', 'INVALID_INPUT', '시간 범위 1시간 미만'
);
select throws_ok(
  format($$ select public.create_event('x', 'time', array[%L::date]) $$, (select d from today)),
  'P0001', 'INVALID_INPUT', '시간 모드에 시간 값 없음'
);
select throws_ok(
  format($$ select public.create_event('x', 'date', array[%L::date], 18, 48) $$, (select d from today)),
  'P0001', 'INVALID_INPUT', '날짜만 모드에 시간 값'
);
select throws_ok(
  format($$ select public.create_event('x', 'week', array[%L::date]) $$, (select d from today)),
  'P0001', 'INVALID_INPUT', '모르는 모드'
);
select throws_ok(
  format($$ select public.create_event(repeat('가', 31), 'date', array[%L::date]) $$, (select d from today)),
  'P0001', 'INVALID_INPUT', '제목 31자'
);

select * from finish();
rollback;
