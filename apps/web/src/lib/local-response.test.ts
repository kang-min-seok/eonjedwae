// local-response.ts 테스트 — 저장소 예외 시 null, 잘못된 JSON·모양 무시, 토큰 일괄 삭제.

import { describe, expect, it } from 'vitest';
import type { KeyValueStorage } from '@/lib/local-response';
import {
  clearAllCredentials,
  credentialKey,
  readCredential,
  writeCredential,
} from '@/lib/local-response';

function memoryStorage(): KeyValueStorage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
    get length() {
      return map.size;
    },
    key: (index) => [...map.keys()][index] ?? null,
  };
}

function throwingStorage(): KeyValueStorage {
  const fail = () => {
    throw new Error('SecurityError');
  };
  return { getItem: fail, setItem: fail, removeItem: fail, length: 0, key: fail };
}

const credential = { responseId: 'r1', token: 't1' };

describe('local-response', () => {
  it('저장한 값을 다시 읽는다', () => {
    const storage = memoryStorage();
    expect(writeCredential(storage, 'abc', credential)).toBe(true);
    expect(readCredential(storage, 'abc')).toEqual(credential);
    writeCredential(storage, 'abc', null);
    expect(readCredential(storage, 'abc')).toBeNull();
  });

  it('저장소가 예외를 던지면 null·false', () => {
    const storage = throwingStorage();
    expect(readCredential(storage, 'abc')).toBeNull();
    expect(writeCredential(storage, 'abc', credential)).toBe(false);
    expect(() => clearAllCredentials(storage)).not.toThrow();
  });

  it('잘못된 JSON이나 다른 모양은 무시한다', () => {
    const storage = memoryStorage();
    storage.setItem(credentialKey('abc'), '{not json');
    expect(readCredential(storage, 'abc')).toBeNull();
    storage.setItem(credentialKey('abc'), JSON.stringify({ responseId: 1 }));
    expect(readCredential(storage, 'abc')).toBeNull();
  });

  it('토큰만 지우고 만든 모임 표시와 다른 키는 남긴다', () => {
    const storage = memoryStorage();
    writeCredential(storage, 'abc', credential);
    storage.setItem('eonjedwae:created:abc', '1');
    storage.setItem('msw-db', '{}');
    clearAllCredentials(storage);
    expect(readCredential(storage, 'abc')).toBeNull();
    expect(storage.getItem('eonjedwae:created:abc')).toBe('1');
    expect(storage.getItem('msw-db')).toBe('{}');
  });
});
