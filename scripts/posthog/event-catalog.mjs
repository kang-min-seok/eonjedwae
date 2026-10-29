// apps/web/src/lib/analytics.ts의 AnalyticsEvents에서 이벤트·속성 이름을 읽고, 인사이트 정의에 쓰인 이름과 대조한다.
// 대시보드 정의가 앱과 따로 놀면 오타 하나로 인사이트가 조용히 0을 보이므로, 보내기 전에 실패시킨다.

import { readFileSync } from 'node:fs';

export const ANALYTICS_PATH = 'apps/web/src/lib/analytics.ts';

/** posthog.register로 모든 이벤트에 붙는 속성(instrumentation-client.ts). */
const SUPER_PROPERTIES = ['app_env', 'locale'];

/** 이벤트 이름 → 속성 이름 집합. */
export function readEventCatalog(path = ANALYTICS_PATH) {
  const source = readFileSync(path, 'utf8');
  const body = source.match(/export interface AnalyticsEvents \{([\s\S]*?)\n\}/)?.[1];
  if (!body) throw new Error(`${path}에서 AnalyticsEvents를 찾지 못했습니다`);

  const catalog = new Map();
  for (const [, name, props] of body.matchAll(/^ {2}(\w+): \{([\s\S]*?)\};/gm)) {
    catalog.set(name, new Set([...props.matchAll(/(\w+)\??:/g)].map(([, prop]) => prop)));
  }
  return catalog;
}

/** 정의에서 analytics.ts에 없는 이벤트·속성 이름을 찾아 설명 문장 목록으로 돌려준다. */
export function findUnknownNames(insights, catalog) {
  const problems = new Set();

  const checkEvent = (event, where) => {
    if (!catalog.has(event)) problems.add(`${where}: 이벤트 '${event}'가 AnalyticsEvents에 없음`);
  };
  const checkProp = (prop, event, where) => {
    if (SUPER_PROPERTIES.includes(prop)) return;
    const known = event
      ? catalog.get(event)?.has(prop)
      : [...catalog.values()].some((props) => props.has(prop));
    if (!known) problems.add(`${where}: 속성 '${prop}'가 ${event ?? '어떤 이벤트'}에 없음`);
  };

  const walk = (node, event, where) => {
    if (Array.isArray(node)) return node.forEach((item) => walk(item, event, where));
    if (!node || typeof node !== 'object') return;

    // EventsNode는 event, 리텐션 대상은 id에 이벤트 이름을 담는다. null이면 모든 이벤트
    const own = node.kind === 'EventsNode' ? (node.event ?? node.id) : undefined;
    if (typeof own === 'string') checkEvent(own, where);
    const scope = typeof own === 'string' ? own : event;

    if (node.type === 'event' && typeof node.key === 'string') checkProp(node.key, scope, where);
    if (node.type === 'hogql') {
      for (const [, name] of node.key.matchAll(/'(\w+)'/g)) checkEvent(name, where);
    }
    if (node.breakdown_type === 'event') checkProp(node.breakdown, scope, where);
    if (node.kind === 'HogQLQuery') {
      const named = [...node.query.matchAll(/event = '(\w+)'/g)].map(([, name]) => name);
      named.forEach((name) => checkEvent(name, where));
      for (const [, prop] of node.query.matchAll(/properties\.(\w+)/g)) {
        named.forEach((name) => checkProp(prop, name, where));
      }
    }

    Object.values(node).forEach((value) => walk(value, scope, where));
  };

  for (const insight of insights) walk(insight.query, undefined, insight.name);
  return [...problems];
}
