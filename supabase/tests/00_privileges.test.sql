-- anon 권한 경계: 읽기는 events 전체와 responses의 공개 컬럼만, 쓰기는 public RPC로만.
-- 정책이나 권한 한 줄이 잘못 열려 토큰 해시가 새거나 직접 쓰기가 열리는 것을 막는 회귀 테스트다.

begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

-- 테이블 권한
select ok(has_table_privilege('anon', 'public.events', 'select'), 'anon은 events를 읽을 수 있다');
select ok(not has_table_privilege('anon', 'public.responses', 'select'), 'anon은 responses 전체 select 권한이 없다');
select ok(
  has_column_privilege('anon', 'public.responses', 'slots', 'select'),
  'anon은 responses.slots를 읽을 수 있다'
);
select ok(
  not has_column_privilege('anon', 'public.responses', 'edit_token_hash', 'select'),
  'anon은 responses.edit_token_hash를 읽을 수 없다'
);
select ok(
  not has_table_privilege('anon', 'public.feedback', 'select'),
  'anon은 feedback을 읽을 수 없다'
);

select ok(
  not has_table_privilege('anon', 'public.' || t, 'insert,update,delete,truncate'),
  format('anon은 %s에 직접 쓸 수 없다', t)
)
from unnest(array['events', 'responses', 'feedback']) as t;

select ok(
  not has_table_privilege('authenticated', 'public.' || t, 'select,insert,update,delete'),
  format('authenticated는 %s 권한이 없다', t)
)
from unnest(array['events', 'responses', 'feedback']) as t;

-- 함수 권한
select ok(
  not has_schema_privilege('anon', 'private', 'usage'),
  'anon은 private 스키마를 쓸 수 없다'
);
select ok(
  not has_function_privilege('anon', 'private.hash_token(text)', 'execute'),
  'anon은 private 헬퍼를 실행할 수 없다'
);
select ok(
  has_function_privilege('anon', 'public.join_event(text, text)', 'execute'),
  'anon은 public RPC를 실행할 수 있다'
);
select ok(
  not has_function_privilege('authenticated', 'public.join_event(text, text)', 'execute'),
  'authenticated는 public RPC를 실행할 수 없다'
);
-- 반환 모양을 바꾸며 drop 후 다시 만든 함수도 권한을 다시 받았는지
select ok(
  has_function_privilege('anon', 'public.claim_response(text, text)', 'execute'),
  'anon은 claim_response를 실행할 수 있다'
);
select ok(
  not has_function_privilege('authenticated', 'public.claim_response(text, text)', 'execute'),
  'authenticated는 claim_response를 실행할 수 없다'
);

-- 실제로 anon 역할로 실행
insert into public.events (slug, title, mode, dates, last_date)
values ('privTest', '권한 테스트', 'date', array[private.today_kst()], private.today_kst());
insert into public.responses (event_id, name, edit_token_hash)
select id, '테스터', private.hash_token('t') from public.events where slug = 'privTest';

set local role anon;

select is(
  (select count(*)::integer from public.responses r
   join public.events e on e.id = r.event_id where e.slug = 'privTest'),
  1,
  'anon은 정책으로 응답 행을 읽는다'
);
select throws_ok(
  $$ select edit_token_hash from public.responses $$,
  '42501', null, 'anon의 edit_token_hash select는 권한 오류'
);
select throws_ok(
  $$ insert into public.events (slug, title, mode, dates, last_date)
     values ('anonMns2', 'x', 'date', array[current_date], current_date) $$,
  '42501', null, 'anon의 events insert는 권한 오류'
);
select throws_ok(
  $$ update public.responses set slots = '{1}' $$,
  '42501', null, 'anon의 responses update는 권한 오류'
);

reset role;

select * from finish();
rollback;
