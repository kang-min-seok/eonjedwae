// 서비스 전체에 공통인 링크 미리보기 값. 레이아웃과 모임 페이지가 같이 쓴다.
// 하위 페이지의 openGraph는 레이아웃 것과 합쳐지지 않고 통째로 바뀌므로, 모임 페이지도 OPEN_GRAPH_BASE를 펼쳐 넣는다.

/** 배포 주소. sitemap·robots가 절대 URL로 쓴다 */
export const SITE_URL = 'https://eonjedwae-alpha.vercel.app';
export const SITE_NAME = '언제돼';
export const SITE_DESCRIPTION = '링크 하나로 모임 시간을 정해요. 가입 없이 되는 시간을 칠하면 끝.';

export const OPEN_GRAPH_BASE = {
  siteName: SITE_NAME,
  locale: 'ko_KR',
  type: 'website',
} as const;
