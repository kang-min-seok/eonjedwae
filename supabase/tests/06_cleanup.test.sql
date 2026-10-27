-- cleanup_expired_events: 만료 경계(last_date + 30 = 오늘은 유지, + 31은 삭제), 응답 cascade, 의견은 남김, cron 등록.

begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

delete from public.events;

insert into public.events (slug, title, mode, dates, last_date)
select slug, '정리 테스트', 'date', array[private.today_kst() - age], private.today_kst() - age
from (values ('keepxxxx', 30), ('dumpyyyy', 31)) as v (slug, age);
insert into public.responses (event_id, name, edit_token_hash)
select id, '민준', private.hash_token('t') from public.events;
select public.send_feedback('의견', 'dumpyyyy');

select is(private.cleanup_expired_events(), 1, '만료된 1건만 지운다');
select is(
  array(select slug from public.events), array['keepxxxx'], '마지막 날짜 + 30일인 모임은 남는다'
);
select is(
  (select count(*)::integer from public.responses), 1, '지운 모임의 응답은 cascade로 지워진다'
);
select is((select count(*)::integer from public.feedback), 1, '의견은 남는다');
select is(private.cleanup_expired_events(), 0, '다시 돌리면 0건');
select is(
  (select schedule from cron.job where jobname = 'cleanup-expired-events'),
  '0 19 * * *', '매일 19:00 UTC(04:00 KST)로 등록'
);

select * from finish();
rollback;
