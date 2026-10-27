-- 언제돼 스키마: 모임(events)·응답(responses)·의견(feedback) 테이블과 제약, anon 권한 경계.
-- 읽기는 select 정책 + 컬럼 권한(토큰 해시 제외)으로만 열고, 쓰기는 rpc_functions 마이그레이션의 security definer 함수로만 한다.

create extension if not exists pgcrypto with schema extensions;

-- API에 노출하지 않는 헬퍼 함수 자리. config.toml의 api.schemas에 넣지 않아 PostgREST로 부를 수 없다.
create schema private;

create table public.events (
  id          uuid primary key default gen_random_uuid(),
  -- 헷갈리는 글자(0 O l 1 I) 없는 8자
  slug        text not null unique check (slug ~ '^[a-km-np-zA-HJ-NP-Z2-9]{8}$'),
  title       text not null check (char_length(title) between 1 and 30),
  mode        text not null check (mode in ('time', 'date')),
  -- 오름차순·중복 없음은 create_event가 정규화해 넣는다
  dates       date[] not null check (cardinality(dates) between 1 and 31),
  -- 30분 칸 번호(0 = 00:00). end_slot은 포함하지 않는다
  start_slot  smallint check (start_slot between 0 and 47),
  end_slot    smallint check (end_slot between 1 and 48),
  last_date   date not null,
  created_at  timestamptz not null default now(),
  check ((mode = 'time' and start_slot is not null and end_slot >= start_slot + 2)
      or (mode = 'date' and start_slot is null and end_slot is null))
);
create index events_last_date_idx on public.events (last_date);

create table public.responses (
  id               uuid primary key default gen_random_uuid(),
  event_id         uuid not null references public.events (id) on delete cascade,
  name             text not null check (char_length(name) between 1 and 12 and name = btrim(name)),
  -- 편집 토큰의 SHA-256 hex. 원문 토큰은 저장하지 않는다
  edit_token_hash  text not null,
  -- 시간 모드: 날짜순번 × 48 + 칸번호, 날짜만 모드: 날짜순번
  slots            integer[] not null default '{}',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  -- (event_id, name) 인덱스가 event_id 조회도 커버한다
  unique (event_id, name)
);

-- 모임이 지워져도 남긴다(모임과 FK로 묶지 않음)
create table public.feedback (
  id          uuid primary key default gen_random_uuid(),
  event_slug  text check (event_slug ~ '^[a-km-np-zA-HJ-NP-Z2-9]{8}$'),
  message     text not null check (char_length(message) between 1 and 500),
  created_at  timestamptz not null default now()
);

alter table public.events    enable row level security;
alter table public.responses enable row level security;
alter table public.feedback  enable row level security;

-- Supabase는 public의 새 테이블·함수에 anon·authenticated 권한을 기본으로 준다.
-- 명시적으로 회수해 두어야 정책 하나를 잘못 열어도 새지 않는다. 로그인이 없으므로 authenticated에도 주지 않는다.
revoke all on public.events, public.responses, public.feedback from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;

grant select on public.events to anon;
-- edit_token_hash·created_at 제외. 그래서 responses는 select=*가 권한 오류이고, 항상 컬럼을 나열해야 한다
grant select (id, event_id, name, slots, updated_at) on public.responses to anon;
create policy events_read    on public.events    for select to anon using (true);
create policy responses_read on public.responses for select to anon using (true);
-- feedback: anon 권한·정책 없음 (send_feedback RPC로만 쓴다)

revoke all on schema private from public, anon, authenticated;
