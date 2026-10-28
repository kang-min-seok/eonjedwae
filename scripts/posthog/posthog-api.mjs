// PostHog 프로젝트 API 호출(Personal API key, Bearer). 오류 메시지에 키가 섞여 나가지 않게 한곳에서 감싼다.
// 경로는 /api/projects/:id 아래 상대 경로만 받는다 — 다른 프로젝트·조직 엔드포인트는 키 권한 밖이다.

export const POSTHOG_HOST = 'https://us.posthog.com';

/** 응답 본문 중 오류 메시지로 보여 줄 최대 글자 수. */
const ERROR_BODY_LIMIT = 500;

export class PosthogApiError extends Error {
  constructor(status, method, path, detail) {
    super(`PostHog ${method} ${path} → ${status}: ${detail}`);
    this.status = status;
  }
}

export function createPosthogClient({ projectId, apiKey }) {
  const redact = (text) => text.split(apiKey).join('***');

  async function request(method, path, body) {
    const res = await fetch(`${POSTHOG_HOST}/api/projects/${projectId}${path}`, {
      method,
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) {
      throw new PosthogApiError(res.status, method, path, redact(text).slice(0, ERROR_BODY_LIMIT));
    }
    return text ? JSON.parse(text) : null;
  }

  return {
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body),
    patch: (path, body) => request('PATCH', path, body),
  };
}

export const dashboardUrl = (projectId, dashboardId) =>
  `${POSTHOG_HOST}/project/${projectId}/dashboard/${dashboardId}`;
