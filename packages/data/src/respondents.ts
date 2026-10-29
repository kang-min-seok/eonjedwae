// 응답자 목록 규칙. 화면에 보일 순서(이름순)와, 참여·가져오기 결과를 다시 읽지 않고 목록에 넣는 방법을 한곳에 둔다.
// DB 조회 변환(map.ts)과 클라이언트 캐시 갱신(web queries)이 같은 순서 규칙을 쓰게 하려고 분리했다.

import type { Respondent } from '#types';

/** 응답 행 순서는 DB가 보장하지 않으므로(수정하면 바뀜) 이름순으로 고정한다. */
export function byName(a: Respondent, b: Respondent): number {
  return a.name.localeCompare(b.name, 'ko', { numeric: true });
}

/** 같은 id면 교체하고(가져오기: 서버의 최신 칸), 없으면 추가한다(참여). 이름순을 유지한다. */
export function upsertRespondent(
  respondents: readonly Respondent[],
  respondent: Respondent,
): Respondent[] {
  return [...respondents.filter((current) => current.id !== respondent.id), respondent].sort(
    byName,
  );
}
