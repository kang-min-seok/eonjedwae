-- 쓰기 RPC 5개(create_event, join_event, claim_response, save_slots, send_feedback)와 private 헬퍼.
-- anon은 테이블에 직접 쓸 수 없고 이 함수들(security definer)로만 쓴다. 실패는 계약의 오류 코드로 raise → PostgREST 400 {code: P0001, message: <CODE>}.

-- ── private 헬퍼 ─────────────────────────────────────────────

/** 오늘 날짜(KST). 선택 가능 날짜·만료 판정의 기준. */
create function private.today_kst()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Seoul')::date;
$$;

/** 마지막 후보 날짜 + 30일이 지났으면 만료. */
create function private.is_expired(p_last_date date)
returns boolean
language sql
stable
set search_path = ''
as $$
  select p_last_date + 30 < private.today_kst();
$$;

create function private.hash_token(p_token text)
returns text
language sql
immutable
set search_path = ''
as $$
  select encode(extensions.digest(p_token, 'sha256'), 'hex');
$$;

/** 32바이트 난수를 base64url(패딩 없음, 43자)로. */
create function private.new_token()
returns text
language sql
volatile
set search_path = ''
as $$
  select translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/=', '-_');
$$;

/** 헷갈리는 글자(0 O l 1 I) 없는 56자 알파벳에서 8자. */
create function private.new_slug()
returns text
language sql
volatile
set search_path = ''
as $$
  select string_agg(
    substr('abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789',
           get_byte(bytes, i) % 56 + 1, 1),
    '' order by i)
  from extensions.gen_random_bytes(8) as bytes, generate_series(0, 7) as i;
$$;

/**
 * 칸이 모두 모임 범위 안인지. 시간 모드: 날짜순번(s / 48)이 날짜 수 안이고 칸번호(s % 48)가 [start_slot, end_slot) 안.
 * 날짜만 모드: 0 ≤ s < 날짜 수. null 칸은 거절한다.
 */
create function private.valid_slots(p_event public.events, p_slots integer[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(coalesce(
    case p_event.mode
      when 'time' then s >= 0
        and s / 48 < cardinality(p_event.dates)
        and s % 48 >= p_event.start_slot
        and s % 48 < p_event.end_slot
      else s >= 0 and s < cardinality(p_event.dates)
    end, false)), true)
  from unnest(p_slots) as s;
$$;

revoke all on all functions in schema private from public;

-- ── public RPC ───────────────────────────────────────────────

/** 모임을 만들고 slug를 돌려준다. 빈 제목은 '우리 모임', 날짜는 정렬·중복 제거해 저장한다. */
create function public.create_event(
  p_title text,
  p_mode text,
  p_dates date[],
  p_start_slot integer default null,
  p_end_slot integer default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_title text := coalesce(nullif(btrim(p_title), ''), '우리 모임');
  v_today date := private.today_kst();
  v_dates date[];
  v_valid_time boolean;
  v_slug text;
begin
  select array_agg(distinct d order by d) into v_dates from unnest(p_dates) as d;

  v_valid_time := case p_mode
    when 'time' then coalesce(
      p_start_slot between 0 and 47 and p_end_slot between p_start_slot + 2 and 48, false)
    when 'date' then p_start_slot is null and p_end_slot is null
    else false
  end;

  if not v_valid_time
    or char_length(v_title) > 30
    or v_dates is null
    or array_position(v_dates, null) is not null
    or cardinality(v_dates) > 31
    or v_dates[1] < v_today
    or v_dates[cardinality(v_dates)] > v_today + 90
  then
    raise exception 'INVALID_INPUT' using errcode = 'P0001';
  end if;

  -- slug 충돌은 드물어서(56^8) 몇 번만 다시 뽑는다
  for attempt in 1..5 loop
    begin
      insert into public.events (slug, title, mode, dates, start_slot, end_slot, last_date)
      values (private.new_slug(), v_title, p_mode, v_dates, p_start_slot, p_end_slot,
              v_dates[cardinality(v_dates)])
      returning slug into v_slug;
      return v_slug;
    exception when unique_violation then
      null;
    end;
  end loop;

  raise exception 'slug generation failed';
end;
$$;

/** 모임에 이름으로 참여하고 편집 토큰을 발급한다. 모임 행을 잠가 50명 상한·이름 중복 검사가 동시 참여에도 맞게 한다. */
create function public.join_event(p_slug text, p_name text)
returns table (response_id uuid, token text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.events;
  v_name text := btrim(p_name);
  v_token text := private.new_token();
  v_response_id uuid;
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

  insert into public.responses (event_id, name, edit_token_hash)
  values (v_event.id, v_name, private.hash_token(v_token))
  returning id into v_response_id;

  return query select v_response_id, v_token;
end;
$$;

/** 그 이름의 응답에 새 토큰을 발급한다. 해시를 바꾸므로 이전 토큰은 무효가 된다. */
create function public.claim_response(p_slug text, p_name text)
returns table (response_id uuid, token text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.events;
  v_token text := private.new_token();
  v_response_id uuid;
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
  returning r.id into v_response_id;
  if not found then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;

  return query select v_response_id, v_token;
end;
$$;

/** 내 칸 전체를 덮어쓰고 새 updated_at을 돌려준다. 칸은 정렬·중복 제거해 저장한다. */
create function public.save_slots(p_response_id uuid, p_token text, p_slots integer[])
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_response public.responses;
  v_event public.events;
  v_slots integer[];
  v_updated_at timestamptz;
begin
  -- 입력 토큰을 해시한 뒤 비교하므로 단순 비교여도 타이밍으로 원문이 드러나지 않는다
  select * into v_response from public.responses as r where r.id = p_response_id for update;
  if not found or v_response.edit_token_hash is distinct from private.hash_token(p_token) then
    raise exception 'BAD_TOKEN' using errcode = 'P0001';
  end if;

  select * into v_event from public.events as e where e.id = v_response.event_id;
  if private.is_expired(v_event.last_date) then
    raise exception 'EXPIRED' using errcode = 'P0001';
  end if;

  v_slots := array(select distinct s from unnest(p_slots) as s order by s);
  if p_slots is null or not private.valid_slots(v_event, v_slots) then
    raise exception 'INVALID_INPUT' using errcode = 'P0001';
  end if;

  -- now()는 트랜잭션 시작 시각이라 같은 트랜잭션의 연속 저장을 구분하지 못한다
  update public.responses as r
  set slots = v_slots, updated_at = clock_timestamp()
  where r.id = v_response.id
  returning r.updated_at into v_updated_at;

  return v_updated_at;
end;
$$;

/** 의견을 남긴다. 모임 화면에서 보내면 slug를 같이 남긴다. */
create function public.send_feedback(p_message text, p_event_slug text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_message text := btrim(p_message);
  v_event_slug text := nullif(btrim(p_event_slug), '');
begin
  if coalesce(char_length(v_message) not between 1 and 500, true)
    or v_event_slug !~ '^[a-km-np-zA-HJ-NP-Z2-9]{8}$'
  then
    raise exception 'INVALID_INPUT' using errcode = 'P0001';
  end if;

  insert into public.feedback (event_slug, message) values (v_event_slug, v_message);
end;
$$;

revoke execute on function
  public.create_event(text, text, date[], integer, integer),
  public.join_event(text, text),
  public.claim_response(text, text),
  public.save_slots(uuid, text, integer[]),
  public.send_feedback(text, text)
from public, anon, authenticated;

grant execute on function
  public.create_event(text, text, date[], integer, integer),
  public.join_event(text, text),
  public.claim_response(text, text),
  public.save_slots(uuid, text, integer[]),
  public.send_feedback(text, text)
to anon;
