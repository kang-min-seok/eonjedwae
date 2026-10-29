// @eonjedwae/core 진입점. 칸·날짜·칠하기·추천·제한 같은 순수 로직을 내보낸다.
// 서버 SQL과 같은 규칙을 TS로 갖고 있어 화면 계산·사전 검증·MSW 목이 함께 쓴다.

export * from '#limits';
export * from '#slots';
export * from '#dates';
export * from '#paint';
export * from '#availability';
export * from '#best-times';
export * from '#heat';
export * from '#slug';
export * from '#event-input';
export * from '#validation-message';
