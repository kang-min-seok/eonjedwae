// 브라우저에 공개되는 환경 변수 읽기. 목 모드 여부와 Supabase 주소·anon 키를 한 곳에서 정한다.
// 목 모드에서는 로컬 Supabase와 같은 주소를 기본값으로 써서, 목을 끄고 `supabase start`만 켜면 코드 변경 없이 붙게 한다.

const LOCAL_SUPABASE_URL = 'http://127.0.0.1:54321';
const MOCK_ANON_KEY = 'mock-anon-key';

export const API_MOCKING = process.env.NEXT_PUBLIC_API_MOCKING === 'enabled';

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || LOCAL_SUPABASE_URL;

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || (API_MOCKING ? MOCK_ANON_KEY : '');

/** Production에만 넣는다. 비어 있으면(로컬·프리뷰·CI) 지표를 보내지 않는다 */
export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? '';

/** production | preview. 모든 이벤트에 `app_env`로 붙는다 */
export const APP_ENV = process.env.NEXT_PUBLIC_APP_ENV ?? '';

/** 목 모드는 가짜 데이터라 키가 있어도 보내지 않는다 */
export const ANALYTICS_ENABLED = POSTHOG_KEY !== '' && !API_MOCKING;
