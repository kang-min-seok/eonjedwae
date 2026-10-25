// 데이터 계층 오류 코드와 DataError. RPC가 돌려주는 서버 코드와 네트워크·미지 오류를 하나의 코드 체계로 묶는다.
// 서버 코드를 변환하지 않고 그대로 써서, 화면이 "없는 이름"과 "입력 오류"처럼 다른 상황을 구분해 안내할 수 있게 했다.

/** RPC가 `raise exception '<CODE>'`로 돌려주는 코드. PostgREST 오류 body의 `message`에 담긴다. */
export const SERVER_ERROR_CODES = [
  'INVALID_INPUT',
  'EVENT_NOT_FOUND',
  'EXPIRED',
  'EVENT_FULL',
  'NAME_TAKEN',
  'NOT_FOUND',
  'BAD_TOKEN',
] as const;

/** 서버 응답이 아닌 실패. NETWORK: fetch 자체 실패, UNKNOWN: 계약에 없는 오류. */
export const CLIENT_ERROR_CODES = ['NETWORK', 'UNKNOWN'] as const;

export type ServerErrorCode = (typeof SERVER_ERROR_CODES)[number];
export type DataErrorCode = ServerErrorCode | (typeof CLIENT_ERROR_CODES)[number];

export class DataError extends Error {
  readonly code: DataErrorCode;

  constructor(code: DataErrorCode, options?: ErrorOptions) {
    super(code, options);
    this.name = 'DataError';
    this.code = code;
  }
}
