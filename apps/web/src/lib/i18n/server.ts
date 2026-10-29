// 서버 컴포넌트·메타데이터용 언어와 사전. 루트 세그먼트 `[lang]`을 next/root-params로 읽어 props 없이 어디서나 쓴다.
// Cache Components에서는 dynamicParams를 쓸 수 없어, 지원하지 않는 값(proxy를 거치지 않은 주소)은 여기서 404로 막는다.

import { notFound } from 'next/navigation';
import { lang } from 'next/root-params';
import { hasLocale } from '@/lib/i18n/config';
import type { Locale } from '@/lib/i18n/config';
import { MESSAGES } from '@/lib/i18n/messages';
import type { Messages } from '@/lib/i18n/messages';

export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!hasLocale(value)) notFound();
  return value;
}

export async function getMessages(): Promise<Messages> {
  return MESSAGES[await getLocale()];
}
