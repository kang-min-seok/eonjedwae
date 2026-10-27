-- 만료 모임 정리: 매일 04:00 KST에 마지막 후보 날짜 + 30일이 지난 모임을 지운다(응답은 cascade, 의견은 남김).
-- 서버 코드가 없어서 Vercel Cron 대신 DB 안의 pg_cron으로 돌린다.

create extension if not exists pg_cron with schema pg_catalog;

/** 만료 모임을 지우고 지운 건수를 돌려준다. */
create function private.cleanup_expired_events()
returns integer
language plpgsql
set search_path = ''
as $$
declare
  v_deleted integer;
begin
  -- private.is_expired(last_date)와 같은 조건을 last_date 인덱스를 탈 수 있게 풀어 쓴다
  delete from public.events as e where e.last_date < private.today_kst() - 30;
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke all on function private.cleanup_expired_events() from public;

-- 19:00 UTC = 04:00 KST
select cron.schedule(
  'cleanup-expired-events',
  '0 19 * * *',
  'select private.cleanup_expired_events()'
);
