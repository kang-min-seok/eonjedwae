// @eonjedwae/data 진입점. 프론트 ↔ 서버 계약(Database 타입, 도메인 타입, 오류 코드)과 supabase-js 데이터 함수를 내보낸다.
// web과 MSW 목이 같은 계약을 보게 하려고 계약 파일들을 이 패키지 한 곳에서 내보낸다. 목은 `@eonjedwae/data/mocks`로 따로 내보낸다.

export type * from '#database.types';
export * from '#types';
export * from '#errors';
export * from '#client';
export * from '#api';
export { EVENT_SELECT, toEventDetail } from '#map';
export { upsertRespondent } from '#respondents';
export type { EventRow, ResponseRow } from '#map';
