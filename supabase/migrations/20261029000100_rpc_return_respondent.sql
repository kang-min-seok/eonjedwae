-- join_event·claim_response가 편집 토큰과 함께 응답자 행(name, slots, updated_at)을 돌려준다.
-- 클라이언트가 모임을 다시 읽지 않고 캐시에 바로 넣어, 참여·가져오기가 왕복 1회로 끝나게 한다.
-- OUT 컬럼이 바뀌면 create or replace가 안 되어 drop 후 다시 만들고, drop으로 사라진 실행 권한을 다시 준다.
-- 기존 컬럼(response_id, token)은 앞에 그대로 두어, 첫 행의 두 필드만 읽는 이전 클라이언트와도 맞는다.

drop function public.join_event(text, text);
drop function public.claim_response(text, text);

/** 모임에 이름으로 참여하고 편집 토큰을 발급한다. 모임 행을 잠가 50명 상한·이름 중복 검사가 동시 참여에도 맞게 한다. */
create function public.join_event(p_slug text, p_name text)
returns table (response_id uuid, token text, name text, slots integer[], updated_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.events;
  v_name text := btrim(p_name);
  v_token text := private.new_token();
  v_response public.responses;
begin
  select * into v_event from public.events as e where e.slug = p_slug for update;
  if not found then
    raise exception 'EVENT_NOT_FOUND' using errcode = 'P0001';
  end if;
  if private.is_expired(v_event.last_date) then
    raise exception 'EXPIRED' using errcode = 'P0001';
  end if;
  if coalesce(char_length(v_name) not between 1 and 12, true) then
    raise exception 'INVALID_INPUT' using errcode = 'P0001';
  end if;
  if (select count(*) from public.responses as r where r.event_id = v_event.id) >= 50 then
    raise exception 'EVENT_FULL' using errcode = 'P0001';
  end if;
  if exists (select from public.responses as r where r.event_id = v_event.id and r.name = v_name) then
    raise exception 'NAME_TAKEN' using errcode = 'P0001';
  end if;

  -- OUT 컬럼(name, slots, updated_at)과 이름이 겹치므로 returning은 별칭으로 한정한다
  insert into public.responses as r (event_id, name, edit_token_hash)
  values (v_event.id, v_name, private.hash_token(v_token))
  returning r.* into v_response;

  return query select v_response.id, v_token, v_response.name, v_response.slots, v_response.updated_at;
end;
$$;

/** 그 이름의 응답에 새 토큰을 발급한다. 해시를 바꾸므로 이전 토큰은 무효가 된다. 다른 기기에서 칠한 최신 칸을 같이 돌려준다. */
create function public.claim_response(p_slug text, p_name text)
returns table (response_id uuid, token text, name text, slots integer[], updated_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.events;
  v_token text := private.new_token();
  v_response public.responses;
begin
  select * into v_event from public.events as e where e.slug = p_slug;
  if not found then
    raise exception 'EVENT_NOT_FOUND' using errcode = 'P0001';
  end if;
  if private.is_expired(v_event.last_date) then
    raise exception 'EXPIRED' using errcode = 'P0001';
  end if;

  update public.responses as r
  set edit_token_hash = private.hash_token(v_token)
  where r.event_id = v_event.id and r.name = btrim(p_name)
  returning r.* into v_response;
  if not found then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;

  return query select v_response.id, v_token, v_response.name, v_response.slots, v_response.updated_at;
end;
$$;

revoke execute on function
  public.join_event(text, text),
  public.claim_response(text, text)
from public, anon, authenticated;

grant execute on function
  public.join_event(text, text),
  public.claim_response(text, text)
to anon;
