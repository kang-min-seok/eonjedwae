# 언제돼 (eonjedwae)

모임 링크 하나를 단톡방에 보내면, 각자 되는 시간을 꾹 눌러 칠하고, 모두 되는 시간을 바로 보여 주는 웹 서비스. 가입이 없고, 모임 시간을 정하는 기능 하나만 있다.

## 구조

pnpm workspace + Turborepo 모노레포. 브라우저가 Supabase REST를 직접 읽고, 쓰기는 Supabase RPC 함수로만 한다(서버 코드 없음).

| 경로                             | 역할                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------- |
| `apps/web`                       | Next.js 16 — 화면 ①~⑥, MSW 목, PostHog, 링크 미리보기                                             |
| `packages/core`                  | 순수 로직 — 칸 인코딩, 날짜, 칠하기, 추천 시간, 제한                                              |
| `packages/data`                  | 프론트 ↔ 서버 계약 — `Database` 타입, 도메인 타입, 오류 코드, supabase-js 데이터 계층, MSW 핸들러 |
| `packages/eslint-config`         | 공용 ESLint 규칙(`any` 금지, 상위 상대 경로 임포트 금지)                                          |
| `supabase/`                      | (예정) SQL 마이그레이션, RPC, pgTAP 테스트                                                        |
| `docs/prototype/paint-grid.html` | 칠하기 그리드 시험판. 꾹 눌러 칠하기와 안내 방식을 실제 폰에서 확정한 코드라 본 구현의 출발점이다 |

의존 방향은 `web → data → core`. 패키지 내부 임포트는 `#*` subpath imports, `apps/web`은 `@/` 별칭을 쓴다.

## 스크립트

Node 22 이상, pnpm 10.

```bash
pnpm install
pnpm dev            # 모든 앱 개발 서버
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm format:check
```

환경 변수는 `.env.example`을 `apps/web/.env.local`로 복사해 채운다.

설계와 구현 계획은 Obsidian vault `Projects/eonjedwae/`에 있다.
