-- 모임 읽기를 slug 하나만 받는 get_event RPC로 좁힌다.
-- 공개 anon 키로 events·responses를 필터 없이 select하면 모든 모임의 slug와 응답자 이름이 나와,
-- slug를 아는 사람만 들어온다는 전제(claim_response로 남의 응답을 가져올 수 있다)가 깨졌다.
-- anon의 테이블 읽기 권한·정책을 모두 회수하고, 이 함수(security definer)로만 읽게 한다.

revoke select on public.events from anon;
revoke select (id, event_id, name, slots, updated_at) on public.responses from anon;
drop policy events_read on public.events;
drop policy responses_read on public.responses;

/**
 * slug의 모임 1개와 응답자(edit_token_hash 제외)를 json으로 돌려준다. 없으면 null.
 * 모양은 이전 REST 임베드 select(`events?select=...,responses(id,name,slots,updated_at)`)와 같다.
 */
create function public.get_event(p_slug text)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'id', e.id,
    'slug', e.slug,
    'title', e.title,
    'mode', e.mode,
    'dates', e.dates,
    'start_slot', e.start_slot,
    'end_slot', e.end_slot,
    'last_date', e.last_date,
    'responses', coalesce(
      (select json_agg(
                json_build_object('id', r.id, 'name', r.name, 'slots', r.slots, 'updated_at', r.updated_at)
                order by r.created_at)
       from public.responses as r
       where r.event_id = e.id),
      '[]'::json)
  )
  from public.events as e
  where e.slug = p_slug;
$$;

revoke execute on function public.get_event(text) from public, anon, authenticated;
grant execute on function public.get_event(text) to anon;
