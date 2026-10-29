// MSW용 목 DB. 모임·응답을 메모리에 들고 RPC 5개를 서버 SQL과 같은 규칙으로 흉내 낸다(토큰 발급·검증 포함).
// 저장소 어댑터를 주입받아 테스트는 메모리, 브라우저는 localStorage에 영속한다 — 새로고침해도 같은 모임이 보이게.

import {
  charLength,
  DATES_MAX_COUNT,
  DATES_MIN_COUNT,
  DEFAULT_EVENT_TITLE,
  FEEDBACK_MAX_LENGTH,
  generateSlug,
  isExpired,
  isIsoDate,
  isSelectableDate,
  isSlotInEvent,
  isValidTimeRange,
  NAME_MAX_LENGTH,
  normalizeDates,
  RESPONDENTS_MAX,
  TITLE_MAX_LENGTH,
} from '@eonjedwae/core';
import type { ServerErrorCode } from '#errors';
import type { EventRow, JoinRow } from '#map';

export interface MockEvent {
  id: string;
  slug: string;
  title: string;
  mode: 'time' | 'date';
  dates: string[];
  start_slot: number | null;
  end_slot: number | null;
  last_date: string;
}

export interface MockResponse {
  id: string;
  event_id: string;
  name: string;
  slots: number[];
  updated_at: string;
  /** 실제 DB는 해시만 갖지만 목은 원문으로 비교한다 */
  token: string;
}

export interface MockDbState {
  events: MockEvent[];
  responses: MockResponse[];
  feedback: { event_slug: string | null; message: string }[];
}

export interface MockStorage {
  load(): MockDbState | null;
  save(state: MockDbState): void;
}

export function emptyState(): MockDbState {
  return { events: [], responses: [], feedback: [] };
}

export function memoryStorage(initial: MockDbState | null = null): MockStorage {
  let stored = initial;
  return {
    load: () => stored,
    save: (state) => {
      stored = state;
    },
  };
}

/** RPC가 `raise exception`으로 거절할 때. 핸들러가 PostgREST 오류 body로 바꾼다. */
export class MockRpcError extends Error {
  constructor(readonly code: ServerErrorCode) {
    super(code);
  }
}

const TOKEN_BYTES = 32;
const HEX_RADIX = 16;
const UUID_PATTERN = [8, 4, 4, 4, 12];

/** PostgREST가 timestamptz를 내보내는 모양(`…+00:00`, `Z` 아님)으로 맞춘다. */
function toTimestamptz(date: Date): string {
  return date.toISOString().replace(/Z$/, '+00:00');
}

function randomHex(bytes: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (byte) =>
    byte.toString(HEX_RADIX).padStart(2, '0'),
  ).join('');
}

/** crypto.randomUUID는 보안 컨텍스트 전용이라 LAN http에서 없다. getRandomValues로 만든다. */
export function randomId(): string {
  const hex = randomHex(UUID_PATTERN.reduce((sum, length) => sum + length, 0) / 2);
  let offset = 0;
  return UUID_PATTERN.map((length) => {
    const part = hex.slice(offset, offset + length);
    offset += length;
    return part;
  }).join('-');
}

function randomIndex(size: number): number {
  return (crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) % size;
}

function trimmedLengthBetween(value: unknown, min: number, max: number): value is string {
  if (typeof value !== 'string') return false;
  const length = charLength(value.trim());
  return length >= min && length <= max;
}

/** join_event·claim_response 반환 행. 서버 RPC와 같이 편집 토큰과 응답자 행을 담는다. */
function toJoinRow({ id, token, name, slots, updated_at }: MockResponse): JoinRow {
  return { response_id: id, token, name, slots: [...slots], updated_at };
}

export interface CreateEventArgs {
  p_title: unknown;
  p_mode: unknown;
  p_dates: unknown;
  p_start_slot?: unknown;
  p_end_slot?: unknown;
}

export class MockDb {
  private state: MockDbState;

  constructor(
    private readonly storage: MockStorage,
    private readonly today: () => string,
  ) {
    this.state = storage.load() ?? emptyState();
  }

  reset(state: MockDbState): void {
    this.state = structuredClone(state);
    this.persist();
  }

  snapshot(): MockDbState {
    return structuredClone(this.state);
  }

  private persist(): void {
    this.storage.save(this.state);
  }

  getEvent(slug: string): EventRow | null {
    const event = this.state.events.find((candidate) => candidate.slug === slug);
    if (!event) return null;
    const responses = this.state.responses
      .filter((response) => response.event_id === event.id)
      .map(({ id, name, slots, updated_at }) => ({ id, name, slots: [...slots], updated_at }));
    return { ...event, dates: [...event.dates], responses };
  }

  private openEvent(slug: unknown): MockEvent {
    const event = this.state.events.find((candidate) => candidate.slug === slug);
    if (!event) throw new MockRpcError('EVENT_NOT_FOUND');
    if (isExpired(event.last_date, this.today())) throw new MockRpcError('EXPIRED');
    return event;
  }

  createEvent(args: CreateEventArgs): string {
    const { p_title, p_mode, p_dates, p_start_slot = null, p_end_slot = null } = args;
    if (typeof p_title !== 'string' || charLength(p_title.trim()) > TITLE_MAX_LENGTH) {
      throw new MockRpcError('INVALID_INPUT');
    }
    if (!Array.isArray(p_dates) || !p_dates.every((date) => typeof date === 'string')) {
      throw new MockRpcError('INVALID_INPUT');
    }
    const dates = normalizeDates(p_dates);
    const today = this.today();
    if (
      dates.length < DATES_MIN_COUNT ||
      dates.length > DATES_MAX_COUNT ||
      !dates.every((date) => isIsoDate(date) && isSelectableDate(date, today))
    ) {
      throw new MockRpcError('INVALID_INPUT');
    }
    const timeRange =
      p_mode === 'time' &&
      typeof p_start_slot === 'number' &&
      typeof p_end_slot === 'number' &&
      isValidTimeRange(p_start_slot, p_end_slot);
    const dateOnly = p_mode === 'date' && p_start_slot === null && p_end_slot === null;
    if (!timeRange && !dateOnly) throw new MockRpcError('INVALID_INPUT');

    let slug = generateSlug(randomIndex);
    while (this.state.events.some((event) => event.slug === slug)) slug = generateSlug(randomIndex);
    this.state.events.push({
      id: randomId(),
      slug,
      title: p_title.trim() || DEFAULT_EVENT_TITLE,
      mode: timeRange ? 'time' : 'date',
      dates,
      start_slot: timeRange ? p_start_slot : null,
      end_slot: timeRange ? p_end_slot : null,
      last_date: dates.at(-1) ?? today,
    });
    this.persist();
    return slug;
  }

  joinEvent(slug: unknown, name: unknown): JoinRow {
    const event = this.openEvent(slug);
    if (!trimmedLengthBetween(name, 1, NAME_MAX_LENGTH)) throw new MockRpcError('INVALID_INPUT');
    const responses = this.state.responses.filter((response) => response.event_id === event.id);
    if (responses.length >= RESPONDENTS_MAX) throw new MockRpcError('EVENT_FULL');
    const trimmed = name.trim();
    if (responses.some((response) => response.name === trimmed)) {
      throw new MockRpcError('NAME_TAKEN');
    }
    const response: MockResponse = {
      id: randomId(),
      event_id: event.id,
      name: trimmed,
      slots: [],
      updated_at: toTimestamptz(new Date()),
      token: randomHex(TOKEN_BYTES),
    };
    this.state.responses.push(response);
    this.persist();
    return toJoinRow(response);
  }

  claimResponse(slug: unknown, name: unknown): JoinRow {
    const event = this.openEvent(slug);
    const trimmed = typeof name === 'string' ? name.trim() : '';
    const response = this.state.responses.find(
      (candidate) => candidate.event_id === event.id && candidate.name === trimmed,
    );
    if (!response) throw new MockRpcError('NOT_FOUND');
    response.token = randomHex(TOKEN_BYTES);
    this.persist();
    return toJoinRow(response);
  }

  saveSlots(responseId: unknown, token: unknown, slots: unknown): string {
    const response = this.state.responses.find((candidate) => candidate.id === responseId);
    if (!response || response.token !== token) throw new MockRpcError('BAD_TOKEN');
    const event = this.state.events.find((candidate) => candidate.id === response.event_id);
    if (!event) throw new MockRpcError('BAD_TOKEN');
    if (isExpired(event.last_date, this.today())) throw new MockRpcError('EXPIRED');
    const range =
      event.start_slot !== null && event.end_slot !== null
        ? { startSlot: event.start_slot, endSlot: event.end_slot }
        : null;
    if (
      !Array.isArray(slots) ||
      !slots.every(
        (code) => typeof code === 'number' && isSlotInEvent(code, event.dates.length, range),
      )
    ) {
      throw new MockRpcError('INVALID_INPUT');
    }
    response.slots = [...new Set<number>(slots)].sort((a, b) => a - b);
    response.updated_at = toTimestamptz(new Date());
    this.persist();
    return response.updated_at;
  }

  sendFeedback(message: unknown, eventSlug: unknown): void {
    if (!trimmedLengthBetween(message, 1, FEEDBACK_MAX_LENGTH)) {
      throw new MockRpcError('INVALID_INPUT');
    }
    this.state.feedback.push({
      event_slug: typeof eventSlug === 'string' ? eventSlug : null,
      message: message.trim(),
    });
    this.persist();
  }
}
