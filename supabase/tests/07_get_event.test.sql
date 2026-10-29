-- get_event: slug의 모임 1개와 응답자를 이전 REST 임베드 select와 같은 json 모양으로 돌려준다. 없는 slug는 null, 토큰 해시는 내보내지 않는다.

begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

create temp table ev as
select public.create_event('조회 테스트', 'time', array[private.today_kst(), private.today_kst() + 1], 18, 48) as slug;
create temp table joined as
select * from public.join_event((select slug from ev), '지민');
-- 결과 행을 출력하지 않도록 임시 테이블에 받는다
create temp table setup as
select public.save_slots((select response_id from joined), (select token from joined), '{20,19}');
insert into setup select null from public.join_event((select slug from ev), '서연');
-- 다른 모임의 응답자는 섞이지 않는다
insert into setup
select null from public.join_event(public.create_event('다른 모임', 'date', array[private.today_kst()]), '현우');

create temp table got as
select public.get_event((select slug from ev)) as j;

select is(
  (select array_agg(k order by k) from got, json_object_keys(j) as k),
  array['dates', 'end_slot', 'id', 'last_date', 'mode', 'responses', 'slug', 'start_slot', 'title'],
  '모임 필드는 이전 select와 같다'
);
select is(
  (select j ->> 'id' from got),
  (select id::text from public.events where slug = (select slug from ev)),
  '그 slug의 모임을 돌려준다'
);
select is((select j ->> 'title' from got), '조회 테스트', '제목');
select is(
  (select (j -> 'dates')::jsonb from got),
  jsonb_build_array(private.today_kst(), private.today_kst() + 1),
  'dates는 YYYY-MM-DD 배열'
);
select is(
  (select (j ->> 'start_slot')::integer || '-' || (j ->> 'end_slot')::integer from got),
  '18-48',
  '시간 범위'
);
select is(
  (select array_agg(r ->> 'name' order by r ->> 'name') from got, json_array_elements(j -> 'responses') as r),
  array['서연', '지민'],
  '이 모임의 응답자만 담는다'
);
select is(
  (select array_agg(k order by k)
   from got, json_array_elements(j -> 'responses') as r, json_object_keys(r) as k
   where r ->> 'name' = '지민'),
  array['id', 'name', 'slots', 'updated_at'],
  '응답자 필드는 id·name·slots·updated_at뿐이다'
);
select ok(
  (select j::text not like '%' || private.hash_token((select token from joined)) || '%' from got),
  '편집 토큰 해시를 내보내지 않는다'
);
select is(
  (select (r -> 'slots')::jsonb from got, json_array_elements(j -> 'responses') as r where r ->> 'name' = '지민'),
  '[19, 20]'::jsonb,
  '저장된 칸을 돌려준다'
);
select ok(public.get_event('zzzzzzzz') is null, '없는 slug는 null');

select * from finish();
rollback;
