// insights.mjs 정의대로 PostHog 대시보드 "언제돼 MVP"와 인사이트를 맞춘다(pnpm posthog:dashboard [--dry-run]).
// 이름으로 찾아 없으면 만들고 다르면 고치므로 여러 번 돌려도 결과가 같다. 정의에 없는 인사이트는 지우지 않고 이름만 알린다.

import { DASHBOARD, INSIGHTS } from './insights.mjs';
import { findUnknownNames, readEventCatalog } from './event-catalog.mjs';
import { createPosthogClient, dashboardUrl, PosthogApiError } from './posthog-api.mjs';

const DRY_RUN = process.argv.includes('--dry-run');
const LIST_LIMIT = 100;
const FORBIDDEN = 403;

/** remote가 local의 모든 값을 담고 있으면 true. PostHog가 채워 넣는 기본값은 차이로 보지 않는다. */
function contains(remote, local) {
  if (Array.isArray(local)) {
    return (
      Array.isArray(remote) &&
      remote.length === local.length &&
      local.every((item, i) => contains(remote[i], item))
    );
  }
  if (local && typeof local === 'object') {
    return (
      !!remote &&
      typeof remote === 'object' &&
      Object.entries(local).every(([key, value]) => contains(remote[key], value))
    );
  }
  return remote === local;
}

/** 삭제되지 않았고 이름이 정확히 같은 항목. 검색은 부분 일치라 직접 거른다. */
async function findByName(api, collection, name) {
  const { results } = await api.get(
    `/${collection}/?search=${encodeURIComponent(name)}&limit=${LIST_LIMIT}`,
  );
  const matches = results.filter((item) => !item.deleted && item.name === name);
  if (matches.length > 1) {
    throw new Error(
      `'${name}' 이름의 ${collection}가 ${matches.length}개 — 하나만 남기고 다시 실행하세요`,
    );
  }
  return matches[0];
}

const print = (label, body) => console.log(`${label}\n${JSON.stringify(body, null, 2)}`);

async function syncDashboard(api) {
  const existing = await findByName(api, 'dashboards', DASHBOARD.name);
  if (existing) {
    console.log(`대시보드 '${DASHBOARD.name}' 있음 (id ${existing.id})`);
    return existing.id;
  }
  if (DRY_RUN) {
    print(`[dry-run] 대시보드 만들 예정: POST /dashboards/`, DASHBOARD);
    return undefined;
  }
  const created = await api.post('/dashboards/', DASHBOARD);
  console.log(`대시보드 '${DASHBOARD.name}' 만듦 (id ${created.id})`);
  return created.id;
}

/** 인사이트 하나를 맞추고 저장된(또는 저장될) 인사이트를 돌려준다. */
async function syncInsight(api, dashboardId, def) {
  const existing = await findByName(api, 'insights', def.name);

  if (!existing) {
    const body = { ...def, dashboards: dashboardId === undefined ? [] : [dashboardId] };
    if (DRY_RUN) {
      print(`[dry-run] 인사이트 '${def.name}' 만들 예정: POST /insights/`, body);
      return undefined;
    }
    const created = await api.post('/insights/', body);
    console.log(`인사이트 '${def.name}' 만듦 (id ${created.id})`);
    return created;
  }

  const changes = {};
  if (!contains(existing.query, def.query)) changes.query = def.query;
  if (existing.description !== def.description) changes.description = def.description;
  if (dashboardId !== undefined && !existing.dashboards.includes(dashboardId)) {
    changes.dashboards = [...existing.dashboards, dashboardId];
  }

  if (Object.keys(changes).length === 0) {
    console.log(`인사이트 '${def.name}' 변경 없음 (id ${existing.id})`);
    return existing;
  }
  if (DRY_RUN) {
    print(`[dry-run] 인사이트 '${def.name}' 고칠 예정: PATCH /insights/${existing.id}/`, changes);
    return existing;
  }
  const updated = await api.patch(`/insights/${existing.id}/`, changes);
  console.log(
    `인사이트 '${def.name}' 고침: ${Object.keys(changes).join(', ')} (id ${existing.id})`,
  );
  return updated;
}

async function reportUnmanaged(api, dashboardId) {
  const { tiles } = await api.get(`/dashboards/${dashboardId}/`);
  const managed = new Set(INSIGHTS.map((def) => def.name));
  const others = (tiles ?? [])
    .map((tile) => tile.insight?.name)
    .filter((name) => name && !managed.has(name));
  if (others.length > 0) console.log(`정의에 없는 인사이트(그대로 둠): ${others.join(', ')}`);
}

/** 결과 모양이 종류마다 달라 한 줄 요약만 만든다. */
function summarize(kind, response) {
  const results = response.results ?? [];
  switch (kind) {
    case 'TrendsQuery':
      return (
        results
          .map((s) => `${s.action?.custom_name ?? s.label}=${s.count ?? s.aggregated_value}`)
          .join(', ') || '계열 없음'
      );
    case 'FunnelsQuery':
      return results.map((step) => `${step.custom_name ?? step.name} ${step.count}`).join(' → ');
    case 'RetentionQuery':
      return `코호트 ${results.length}개, 시작 인원 합 ${results.reduce((sum, c) => sum + (c.values[0]?.count ?? 0), 0)}`;
    case 'HogQLQuery':
      return response.columns.map((col, i) => `${col}=${results[0]?.[i]}`).join(', ');
    default:
      return `${results.length}행`;
  }
}

/** 저장한 정의를 query 엔드포인트로 한 번씩 실행해 오류가 없는지 본다. 실패 수를 돌려준다. */
async function runInsights(api) {
  let failed = 0;
  for (const def of INSIGHTS) {
    const source = def.query.source;
    try {
      const response = await api.post('/query/', {
        query: source,
        name: `eonjedwae dashboard sync: ${def.name}`,
      });
      console.log(`  ✓ ${def.name}: ${summarize(source.kind, response)}`);
    } catch (error) {
      if (error instanceof PosthogApiError && error.status === FORBIDDEN) throw error;
      failed += 1;
      console.log(`  ✗ ${def.name}: ${error.message}`);
    }
  }
  return failed;
}

async function main() {
  const problems = findUnknownNames(INSIGHTS, readEventCatalog());
  if (problems.length > 0) {
    console.error(`analytics.ts와 맞지 않는 이름:\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`이벤트·속성 이름 확인: 인사이트 ${INSIGHTS.length}개 모두 analytics.ts와 일치`);

  const { POSTHOG_PERSONAL_API_KEY: apiKey, POSTHOG_PROJECT_ID: projectId } = process.env;
  if (!apiKey || !projectId) {
    console.error(
      'POSTHOG_PERSONAL_API_KEY, POSTHOG_PROJECT_ID가 필요합니다(.env.posthog.local, README 참고)',
    );
    process.exit(1);
  }
  const api = createPosthogClient({ projectId, apiKey });

  const dashboardId = await syncDashboard(api);
  for (const def of INSIGHTS) await syncInsight(api, dashboardId, def);
  if (dashboardId !== undefined) await reportUnmanaged(api, dashboardId);

  if (DRY_RUN) {
    console.log('[dry-run] 아무것도 바꾸지 않았습니다');
    return;
  }

  console.log('인사이트 실행 확인:');
  const failed = await runInsights(api);
  console.log(`대시보드: ${dashboardUrl(projectId, dashboardId)}`);
  if (failed > 0) process.exit(1);
}

main().catch((error) => {
  console.error(error.message);
  if (error instanceof PosthogApiError && error.status === FORBIDDEN) {
    console.error('키 권한이 부족합니다 — 위 메시지의 scope를 Personal API key에 추가해야 합니다.');
  }
  process.exit(1);
});
