// Accept-Language 헤더 → 지원 언어. 브라우저(OS) 언어 설정만으로 언어를 정한다(전환 UI·쿠키 없음).
// q값 순으로 보고 언어 서브태그(ko-KR → ko)로 비교한다. 헤더가 없으면 기본 언어, 지원 언어가 하나도 없으면 대체 언어.

import { DEFAULT_LOCALE, FALLBACK_LOCALE, hasLocale } from '@/lib/i18n/config';
import type { Locale } from '@/lib/i18n/config';

const DEFAULT_QUALITY = 1;
const MIN_QUALITY = 0;
const MAX_QUALITY = 1;
const WILDCARD = '*';
const QUALITY_PARAM = /^q=(.*)$/i;

interface LanguageRange {
  language: string;
  quality: number;
}

function parseRange(part: string): LanguageRange | null {
  const [tag = '', ...params] = part.split(';').map((piece) => piece.trim());
  const language = tag.split('-')[0]?.toLowerCase() ?? '';
  if (!language || language === WILDCARD) return null;
  let quality = DEFAULT_QUALITY;
  for (const param of params) {
    const match = QUALITY_PARAM.exec(param);
    if (!match) continue;
    quality = match[1] ? Number(match[1]) : Number.NaN;
  }
  if (!Number.isFinite(quality) || quality <= MIN_QUALITY || quality > MAX_QUALITY) return null;
  return { language, quality };
}

export function negotiateLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage?.trim()) return DEFAULT_LOCALE;
  const languages = acceptLanguage
    .split(',')
    .map(parseRange)
    .filter((range) => range !== null)
    .sort((a, b) => b.quality - a.quality)
    .map((range) => range.language);
  return languages.find(hasLocale) ?? FALLBACK_LOCALE;
}
