// 한국어 사전(원본). 화면·토스트·aria-label·링크 미리보기 문구를 여기 모으고, 다른 언어 사전은 이 모양(Messages)을 따른다.
// 값은 문자열이거나, 변수·조사가 끼는 문장은 함수다. 조사(이/가, 으로/로) 판단은 이 사전 안에서만 한다.

import {
  DATES_MAX_COUNT,
  EXPIRY_DAYS,
  FEEDBACK_MAX_LENGTH,
  NAME_MAX_LENGTH,
  RESPONDENTS_MAX,
  TITLE_MAX_LENGTH,
} from '@eonjedwae/core';
import type { TimePreset, ValidationMessage } from '@eonjedwae/core';
import { particle, withParticle } from '@/lib/i18n/korean';

const QUESTION = '언제 돼요?';
const PAINT_PLEASE = '되는 시간을 칠해 주세요';
const EVENT_GONE = '없거나 기간이 끝난 모임이에요';
const EXPIRED = '기간이 끝난 모임이에요.';
const TRY_AGAIN_LATER = '잠시 뒤 다시 눌러 주세요.';

const validation: Record<ValidationMessage, string> = {
  nameRequired: '이름을 입력해 주세요',
  nameTooLong: `이름은 ${NAME_MAX_LENGTH}자까지예요`,
  titleTooLong: `모임 이름은 ${TITLE_MAX_LENGTH}자까지예요`,
  feedbackRequired: '내용을 입력해 주세요',
  feedbackTooLong: `${FEEDBACK_MAX_LENGTH}자까지 보낼 수 있어요`,
  dateFormat: '날짜 형식이 아니에요',
  datesMin: '날짜를 하나 이상 골라 주세요',
  datesMax: `날짜는 ${DATES_MAX_COUNT}개까지 고를 수 있어요`,
  datesDuplicate: '같은 날짜가 두 번 있어요',
  datesUnselectable: '고를 수 없는 날짜가 있어요',
  timeRangeTooShort: '시간 범위는 1시간 이상이어야 해요',
};

const presets: Record<TimePreset['id'], string> = {
  evening: '저녁',
  day: '낮',
  'all-day': '하루 종일',
};

export const ko = {
  site: {
    brand: '언제돼',
    tagline: '링크 하나로 모임 시간 정하기',
    description: '링크 하나로 모임 시간을 정해요. 가입 없이 되는 시간을 칠하면 끝.',
  },
  /** 제목을 비워 만든 모임에 채워 보내는 이름 */
  defaultTitle: '우리 모임',
  validation,
  common: {
    loading: '불러오는 중…',
    close: '닫기',
    retry: '다시 시도',
    newEvent: '새 모임 만들기',
    eventGone: EVENT_GONE,
  },
  create: {
    datesHeading: '언제 중에 만날까요?',
    datesHint: '날짜를 누르거나 옆으로 쭉 끌어서 여러 날을 고르세요.',
    calendarLoading: '달력을 준비하고 있어요…',
    prevMonth: '이전 달',
    nextMonth: '다음 달',
    titleToggle: '+ 모임 이름 (선택)',
    titleLabel: '모임 이름 (선택)',
    dateLimit: `날짜는 ${DATES_MAX_COUNT}일까지 고를 수 있어요.`,
    next: (count: number) => `다음 · ${count}일`,
    pickDates: '날짜를 골라 주세요',
    backToDates: '‹ 날짜 다시 고르기',
    timeHeading: '몇 시쯤 만날까요?',
    timeHint: (count: number) => `고른 ${count}일 모두 같은 시간대로 물어봐요.`,
    creating: '만드는 중…',
    createLink: '링크 만들기',
    createFailed: `링크를 만들지 못했어요. ${TRY_AGAIN_LATER}`,
    invalidInput: '입력을 확인해 주세요',
  },
  time: {
    rangeLabel: '시간 범위',
    presets,
    custom: '직접 고르기',
    startTime: '시작 시각',
    endTime: '끝 시각',
    dateOnly: '시간은 안 정할래요, 날짜만',
  },
  share: {
    created: '모임 링크가 생겼어요',
    heading: '이 링크를 단톡방에 보내세요',
    body: (title: string | undefined) =>
      `${title ? `"${title}"에 ` : ''}들어온 사람이 이름만 넣고 되는 시간을 칠해요.`,
    linkLabel: '모임 링크',
    joinToo: '나도 시간 입력하기',
    share: '공유하기',
    copied: '복사했어요. 단톡방에 붙여 넣으세요.',
    copyFailed: '복사하지 못했어요. 위 링크를 길게 눌러 복사해 주세요.',
    shareTitle: (title: string | undefined) => (title ? `${title} · ${QUESTION}` : QUESTION),
    shareText: '되는 시간을 꾹 눌러 칠해 주세요.',
  },
  event: {
    question: QUESTION,
    heading: (title: string) => `${title} · ${QUESTION}`,
    loadFailedTitle: '모임을 불러오지 못했어요',
    loadFailedBody: '인터넷 연결을 확인하고 다시 시도해 주세요.',
    notFoundBody: `링크가 맞는지 확인해 주세요. 마지막 날짜에서 ${EXPIRY_DAYS}일이 지난 모임은 지워져요.`,
    expiredTitle: '기간이 끝난 모임이에요',
    expiredBody: (title: string) => `'${title}'의 마지막 날짜가 지났어요. 새 모임을 만들어 주세요.`,
    joinedAs: (name: string) => `${name}님으로 참여 중`,
    tabs: { mine: '내 시간', all: '모두의 시간' },
    showResults: '결과 보기',
    editMine: '내 시간 고치기',
    badToken: '다른 기기에서 이 응답을 가져갔어요. 이름을 다시 눌러 주세요.',
  },
  nameGate: {
    responded: (count: number) => `지금 ${count}명 응답했어요. `,
    hint: '이름을 넣고 되는 시간을 칠해 주세요.',
    full: `이 모임은 ${RESPONDENTS_MAX}명이 모두 찼어요. 이미 응답했다면 아래에서 내 이름을 누르세요.`,
    nameLabel: '내 이름',
    namePlaceholder: '예: 지민',
    starting: '시작 중…',
    start: '시작',
    taken: (name: string) =>
      `이미 ‘${name}’${particle(name, '이', '가')} 있어요. 내 응답이면 이어서 고칠게요.`,
    continueMine: '내 응답 이어서 고치기',
    useOtherName: '다른 이름 쓰기',
    respondentsHeading: '이미 응답했다면 내 이름을 누르세요',
  },
  paint: {
    timeHint: {
      before: '되는 시간을 ',
      strong: '꾹 누른 채로 쭉',
      after: ' 칠하세요. 날짜를 누르면 하루 전체가 칠해져요.',
    },
    dateHint: '되는 날을 모두 눌러 주세요. 다시 누르면 지워져요.',
    tapHint: '여러 칸은 꾹 누른 채로 움직이면 한 번에 칠해져요.',
    dragPraise: '잘했어요. 이제 되는 시간을 다 칠하면 끝이에요.',
    paintDay: (date: string) => `${date} 하루 전체 칠하기`,
    dateAvailable: (date: string) => `${date} 돼요`,
    prevDates: '이전 날짜',
    nextDates: '다음 날짜',
    hour: (hour: number) => `${hour}시`,
    coachTitle: '꾹 누른 채로 쭉 움직이세요',
    coachBody: '파란 원이 다 차면 칠해지기 시작해요. 그냥 밀면 화면만 움직여요.',
  },
  results: {
    waiting: '친구들이 칠하면 겹치는 시간이 보여요. 링크를 단톡방에 보내 주세요.',
    bestHeading: '이때 만나면 돼요',
    noOverlap: '아직 겹치는 시간이 없어요',
    everyone: (total: number) => `${total}명 모두`,
    missing: (available: number, total: number, names: string) =>
      `${available}/${total}명 · ${names} 빠짐`,
    heatHint: '진할수록 많은 사람이 되는 시간이에요. 칸을 누르면 누가 되는지 보여요.',
    dateHint: '날짜를 누르면 누가 되는지 보여요.',
    people: (count: number) => `${count}명`,
    /** 날짜별 막대 오른쪽 좁은 칸 */
    countShort: (count: number) => `${count}명`,
    available: '돼요',
    unavailable: '안 돼요',
    noneUnavailable: '없어요',
    noneAvailable: '아무도 없어요',
  },
  respondents: {
    heading: (count: number) => `${count}명 응답`,
    meSuffix: ' (나)',
    claim: (name: string) => `${withParticle(name, '으로', '로')} 이어서 고치기`,
    confirmTitle: (name: string) => `'${name}' 이름으로 이어서 고칠까요?`,
    confirmBody:
      '내 응답이 맞을 때만 눌러 주세요. 이 기기에서 고치면 전에 쓰던 기기에서는 더 고칠 수 없어요.',
    confirmYes: '네, 제 응답이에요',
  },
  createOwn: {
    prompt: '다른 모임 시간도 링크 하나로 정해 보세요',
    link: '모임 만들기',
  },
  feedback: {
    link: '의견 보내기',
    fieldLabel: '의견',
    placeholder: '불편했던 점, 있었으면 하는 것 무엇이든 좋아요.',
    sending: '보내는 중…',
    send: '보내기',
    sent: '보내 주셔서 고마워요.',
    failed: `보내지 못했어요. ${TRY_AGAIN_LATER}`,
  },
  save: {
    retrying: '저장하지 못했어요. 다시 시도할게요',
    failed: '저장 안 됨 · 다시 시도',
  },
  errors: {
    eventFull: `이 모임은 ${RESPONDENTS_MAX}명이 모두 찼어요.`,
    expired: EXPIRED,
    nameInvalid: `이름은 1~${NAME_MAX_LENGTH}자로 넣어 주세요.`,
    joinFailed: `시작하지 못했어요. ${TRY_AGAIN_LATER}`,
    claimed: '이어서 고칠 수 있어요.',
    claimNotFound: '그 이름의 응답이 없어요.',
    claimFailed: `가져오지 못했어요. ${TRY_AGAIN_LATER}`,
  },
  preview: {
    badge: (count: number) =>
      count ? `지금 ${count}명 응답했어요 · ${PAINT_PLEASE}` : PAINT_PLEASE,
    description: (count: number) =>
      count
        ? `지금 ${count}명 응답했어요. ${PAINT_PLEASE}.`
        : `${PAINT_PLEASE}. 가입 없이 이름만 넣으면 돼요.`,
  },
};

export type Messages = typeof ko;
