// 서비스 대표 주소와 예전 주소. 메타데이터·sitemap·robots가 대표 주소를 절대 URL로 쓰고, proxy가 예전 주소를 대표 주소로 옮긴다.
// proxy가 사전·메타데이터 모듈을 끌어오지 않도록 주소 값만 따로 둔다.

/** 대표 주소. canonical·hreflang·sitemap·OG 이미지 절대 URL의 기준이다 */
export const SITE_URL = 'https://whenokay.com';

/** 커스텀 도메인 전에 쓰던 Vercel 기본 주소. 이미 퍼진 모임 링크가 있어 경로를 유지한 채 대표 주소로 영구 이동한다 */
export const LEGACY_HOSTS: readonly string[] = ['eonjedwae-alpha.vercel.app'];

/** 예전 주소로 온 요청이면 같은 경로·쿼리의 대표 주소, 아니면 null. 미리보기 배포(*.vercel.app의 다른 이름)는 건드리지 않는다 */
export function legacyRedirectUrl(
  host: string | null,
  pathname: string,
  search: string,
): string | null {
  if (!host || !LEGACY_HOSTS.includes(host.toLowerCase())) return null;
  return `${SITE_URL}${pathname}${search}`;
}
