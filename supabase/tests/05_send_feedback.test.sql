-- send_feedback: trim해 저장, slug는 선택, 빈 의견·501자·잘못된 slug 거절.

begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

select lives_ok($$ select public.send_feedback('  좋아요  ') $$, 'slug 없이 보낸다');
select lives_ok($$ select public.send_feedback(repeat('가', 500), 'three333') $$, '500자, slug와 함께');
select results_eq(
  $$ select event_slug, message from public.feedback order by char_length(message) $$,
  $$ values (null::text, '좋아요'::text), ('three333', repeat('가', 500)) $$,
  'trim해 저장하고 slug를 남긴다'
);
select throws_ok(
  $$ select public.send_feedback(repeat('가', 501)) $$, 'P0001', 'INVALID_INPUT', '501자'
);
select throws_ok(
  $$ select public.send_feedback('   ') $$, 'P0001', 'INVALID_INPUT', '빈 의견'
);

select * from finish();
rollback;
