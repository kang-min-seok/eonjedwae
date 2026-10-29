// 언어 → 사전 표. 서버(getMessages)와 클라이언트(useMessages)가 같은 표에서 고른다.

import type { Locale } from '@/lib/i18n/config';
import { en } from '@/lib/i18n/messages/en';
import { ko } from '@/lib/i18n/messages/ko';
import type { Messages } from '@/lib/i18n/messages/ko';

export type { Messages };

export const MESSAGES: Record<Locale, Messages> = { ko, en };
