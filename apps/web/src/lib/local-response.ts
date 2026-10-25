// 이 브라우저의 응답 편집 권한 저장소. localStorage `eonjedwae:<slug>` = {responseId, token}, 만든 모임 표시를 다룬다.
// 여러 컴포넌트가 같은 값을 보도록 useSyncExternalStore 모듈 스토어로 감싸고, 저장소 예외(사파리 프라이빗 등)는 null로 흡수한다.

import { useSyncExternalStore } from 'react';
import type { ResponseCredential } from '@eonjedwae/data';

const KEY_PREFIX = 'eonjedwae:';
const CREATED_PREFIX = `${KEY_PREFIX}created:`;
const CREATED_MARK = '1';

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  readonly length: number;
  key(index: number): string | null;
}

export function credentialKey(slug: string): string {
  return `${KEY_PREFIX}${slug}`;
}

function isCredential(value: unknown): value is ResponseCredential {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.responseId === 'string' && typeof candidate.token === 'string';
}

export function readCredential(storage: KeyValueStorage, slug: string): ResponseCredential | null {
  try {
    const raw = storage.getItem(credentialKey(slug));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isCredential(parsed) ? { responseId: parsed.responseId, token: parsed.token } : null;
  } catch {
    return null;
  }
}

export function writeCredential(
  storage: KeyValueStorage,
  slug: string,
  credential: ResponseCredential | null,
): boolean {
  try {
    if (credential) storage.setItem(credentialKey(slug), JSON.stringify(credential));
    else storage.removeItem(credentialKey(slug));
    return true;
  } catch {
    return false;
  }
}

/** 모든 모임의 편집 권한을 지운다(목 메뉴 "내 토큰 지우기"). 만든 모임 표시는 남긴다. */
export function clearAllCredentials(storage: KeyValueStorage): void {
  try {
    const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i));
    for (const key of keys) {
      if (key?.startsWith(KEY_PREFIX) && !key.startsWith(CREATED_PREFIX)) storage.removeItem(key);
    }
  } catch {
    // 저장소를 쓸 수 없으면 지울 것도 없다
  }
}

function browserStorage(): KeyValueStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** 쓰기에 실패해도(저장소 막힘) 이번 탭에서는 기억하도록 메모리 캐시를 원본으로 둔다. */
const cache = new Map<string, ResponseCredential | null>();
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function onStorage(event: StorageEvent) {
  if (event.key === null || event.key.startsWith(KEY_PREFIX)) {
    cache.clear();
    notify();
  }
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener('storage', onStorage);
  };
}

export function getCredential(slug: string): ResponseCredential | null {
  if (!cache.has(slug)) {
    const storage = browserStorage();
    cache.set(slug, storage ? readCredential(storage, slug) : null);
  }
  return cache.get(slug) ?? null;
}

export function setCredential(slug: string, credential: ResponseCredential | null): void {
  cache.set(slug, credential);
  const storage = browserStorage();
  if (storage) writeCredential(storage, slug, credential);
  notify();
}

/** undefined = 서버 렌더·하이드레이션 중이라 아직 모름. */
export function useCredential(slug: string): ResponseCredential | null | undefined {
  return useSyncExternalStore<ResponseCredential | null | undefined>(
    subscribe,
    () => getCredential(slug),
    () => undefined,
  );
}

export function markCreated(slug: string): void {
  try {
    browserStorage()?.setItem(`${CREATED_PREFIX}${slug}`, CREATED_MARK);
  } catch {
    // 만든 사람 표시는 지표용이라 실패해도 흐름에 영향이 없다
  }
}

export function isCreator(slug: string): boolean {
  try {
    return browserStorage()?.getItem(`${CREATED_PREFIX}${slug}`) === CREATED_MARK;
  } catch {
    return false;
  }
}

export function clearAllBrowserCredentials(): void {
  const storage = browserStorage();
  if (storage) clearAllCredentials(storage);
  cache.clear();
  notify();
}
