# 언제돼 (eonjedwae)

모임 링크 하나를 단톡방에 보내면, 각자 되는 시간을 꾹 눌러 칠하고, 모두 되는 시간을 바로 보여 주는 웹 서비스. 가입이 없고, 모임 시간을 정하는 기능 하나만 있다.

## 구조

pnpm workspace + Turborepo 모노레포. 브라우저가 Supabase RPC 함수로만 읽고 쓴다(서버 코드 없음). 읽기도 slug 하나를 받는 `get_event`뿐이라 anon 키로 모임 목록을 훑을 수 없다.

| 경로                             | 역할                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------- |
| `apps/web`                       | Next.js 16 — 화면 ①~⑥, MSW 목, PostHog, 링크 미리보기                                             |
| `packages/core`                  | 순수 로직 — 칸 인코딩, 날짜, 칠하기, 추천 시간, 제한                                              |
| `packages/data`                  | 프론트 ↔ 서버 계약 — `Database` 타입, 도메인 타입, 오류 코드, supabase-js 데이터 계층, MSW 핸들러 |
| `packages/eslint-config`         | 공용 ESLint 규칙(`any` 금지, 상위 상대 경로 임포트 금지)                                          |
| `supabase/`                      | Supabase CLI — SQL 마이그레이션(테이블·권한·RPC·`pg_cron`), pgTAP 테스트, 로컬 시드               |
| `docs/prototype/paint-grid.html` | 칠하기 그리드 시험판. 꾹 눌러 칠하기와 안내 방식을 실제 폰에서 확정한 코드라 본 구현의 출발점이다 |

다국어는 한국어·영어(영어 브랜드 WhenOkay)다. `apps/web/src/proxy.ts`가 브라우저 언어(`Accept-Language`)로 내부 `app/[lang]` 경로에 rewrite하고, 문구는 `apps/web/src/lib/i18n/messages`의 TS 사전에 있다. 홈만 `/`(ko)·`/en`(en) 주소를 따로 두어 검색에 각각 색인되고, 모임 링크 `/e/<slug>`에는 언어를 넣지 않아 받는 사람마다 자기 언어로 열린다.

의존 방향은 `web → data → core`. 패키지 내부 임포트는 `#*` subpath imports, `apps/web`은 `@/` 별칭을 쓴다.

## 스크립트

Node 22 이상, pnpm 10.

```bash
pnpm install
pnpm dev            # 모든 앱 개발 서버
pnpm dev:mock       # 서버 없이 MSW 목으로 web 개발 서버 (Supabase 요청을 가로챔)
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm format:check
```

### 로컬 Supabase (`db:*`)

Docker가 켜져 있어야 한다.

```bash
pnpm db:start       # 로컬 Supabase 시작(마이그레이션 + seed.sql). API 127.0.0.1:54321, Studio 127.0.0.1:54323
pnpm db:reset       # DB를 마이그레이션부터 다시 만들고 시드를 넣는다
pnpm db:test        # pgTAP 테스트(supabase/tests)
pnpm db:lint        # plpgsql 린트
pnpm db:types       # packages/data/src/database.types.ts 재생성 — 마이그레이션을 바꾸면 같이 커밋
pnpm db:stop
```

로컬 DB로 web을 띄울 때는 `pnpm supabase status`의 `ANON_KEY`를 `NEXT_PUBLIC_SUPABASE_ANON_KEY`에 넣고 `NEXT_PUBLIC_API_MOCKING`을 비운다. 시드는 목 시나리오와 같은 모임 `three333`, `dates222`, `fifty555`, `expired9`를 만든다.

환경 변수는 `.env.example`을 `apps/web/.env.local`로 복사해 채운다.

### 목 모드 (`dev:mock`)

`NEXT_PUBLIC_API_MOCKING=enabled`로 web을 띄우면 MSW가 `<SUPABASE_URL>/rest/v1/...` 요청을 가로채 PostgREST처럼 응답한다. 목 DB는 브라우저 `localStorage['msw-db']`에 남아 새로고침해도 유지된다.

- 시나리오: 주소에 `?scenario=<이름>`을 붙이거나 오른쪽 위 "목 데이터" 배지 메뉴에서 고른다 — `default`(빈 DB), `three-people`(`/e/three333`), `date-mode`(`/e/dates222`), `full`(`/e/fifty555`, 50명), `expired`(`/e/expired9`), `save-fail`(저장 처음 2번 실패), `slow`(응답 1.5초)
- 배지 메뉴의 "내 토큰 지우기"로 다른 기기에서 연 것처럼 흉내 낸다(이름 눌러 가져오기 확인용).

### PostHog 대시보드 (`posthog:dashboard`)

PostHog 대시보드 "언제돼 MVP"와 인사이트 9개를 `scripts/posthog/insights.mjs` 정의로 만들고 맞춘다. 이름으로 찾아 없으면 만들고 다르면 고치므로 여러 번 돌려도 된다. 정의에 없는 인사이트는 지우지 않는다.

1. PostHog Settings → Personal API keys에서 키를 만든다. 프로젝트는 언제돼 하나, scope는 `dashboard:write`, `insight:write`, `query:read`.
2. 레포 루트 `.env.posthog.local`(gitignore됨)에 직접 쓴다 — 채팅·커밋에 붙이지 않는다.
   ```
   POSTHOG_PERSONAL_API_KEY=phx_...
   POSTHOG_PROJECT_ID=<프로젝트 ID>
   ```
3. 실행
   ```bash
   pnpm posthog:dashboard --dry-run   # 보낼 내용만 출력(조회만 함)
   pnpm posthog:dashboard             # 맞춘 뒤 인사이트를 한 번씩 실행해 오류 확인, 대시보드 URL 출력
   ```

정의에 쓰인 이벤트·속성 이름은 `apps/web/src/lib/analytics.ts`의 `AnalyticsEvents`와 대조해, 다르면 아무것도 보내지 않고 실패한다. DB 기준 교차 확인용 SQL은 `supabase/queries/metrics.sql`(Supabase SQL Editor에서 수동 실행).

설계와 구현 계획은 Obsidian vault `Projects/eonjedwae/`에 있다.
