// @eonjedwae/data/mocks 진입점. 목 DB·시드·시나리오·PostgREST 흉내 핸들러를 내보낸다.
// 목 코드가 프로덕션 번들에 들어가지 않도록 메인 진입점과 분리된 서브패스로만 내보낸다.

export * from '#mocks/db';
export * from '#mocks/fixtures';
export * from '#mocks/scenarios';
export * from '#mocks/handlers';

/** 목 모드에서 supabase-js가 부를 주소·키. 로컬 Supabase와 같아 목을 끄면 그대로 로컬 DB로 붙는다. */
export const MOCK_SUPABASE_URL = 'http://127.0.0.1:54321';
export const MOCK_ANON_KEY = 'mock-anon-key';
