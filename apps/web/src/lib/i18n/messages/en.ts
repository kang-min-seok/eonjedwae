// 영어 사전. 모양은 한국어 원본(Messages)을 그대로 따라 키·인자가 빠지면 타입 오류가 난다.
// 홈 날짜 단계 머리말은 첫 HTML에 실려 검색엔진이 읽으므로 검색 의도("find a time to meet")에 맞춘다. 복수형은 plural()로 고른다.

import {
  DATES_MAX_COUNT,
  EXPIRY_DAYS,
  FEEDBACK_MAX_LENGTH,
  NAME_MAX_LENGTH,
  RESPONDENTS_MAX,
  TITLE_MAX_LENGTH,
} from '@eonjedwae/core';
import type { TimePreset, ValidationMessage } from '@eonjedwae/core';
import type { Messages } from '@/lib/i18n/messages/ko';

const pluralRules = new Intl.PluralRules('en');

function plural(count: number, one: string, other: string): string {
  return pluralRules.select(count) === 'one' ? one : other;
}

const QUESTION = 'When are you free?';
const PAINT_PLEASE = 'Paint the times you’re free';
const TRY_AGAIN_LATER = 'Please try again in a moment.';

const validation: Record<ValidationMessage, string> = {
  nameRequired: 'Please enter your name',
  nameTooLong: `Names can be up to ${NAME_MAX_LENGTH} characters`,
  titleTooLong: `Event names can be up to ${TITLE_MAX_LENGTH} characters`,
  feedbackRequired: 'Please write something',
  feedbackTooLong: `You can send up to ${FEEDBACK_MAX_LENGTH} characters`,
  dateFormat: 'That isn’t a valid date',
  datesMin: 'Pick at least one date',
  datesMax: `You can pick up to ${DATES_MAX_COUNT} dates`,
  datesDuplicate: 'The same date appears twice',
  datesUnselectable: 'Some dates can’t be picked',
  timeRangeTooShort: 'The time range must be at least 1 hour',
};

const presets: Record<TimePreset['id'], string> = {
  evening: 'Evening',
  day: 'Daytime',
  'all-day': 'All day',
};

export const en: Messages = {
  site: {
    brand: 'WhenOkay',
    tagline: 'Find a time to meet with one link',
    description:
      'Find a time that works for everyone with one link. No sign-up — just paint the times you’re free.',
  },
  defaultTitle: 'Our meetup',
  validation,
  common: {
    loading: 'Loading…',
    close: 'Close',
    retry: 'Try again',
    newEvent: 'Create a new event',
    eventGone: 'This event doesn’t exist or has ended',
  },
  create: {
    datesHeading: 'Find a time to meet',
    datesHint: 'Tap or drag across the calendar to pick the days that might work for your group.',
    calendarLoading: 'Getting the calendar ready…',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    titleToggle: '+ Event name (optional)',
    titleLabel: 'Event name (optional)',
    dateLimit: `You can pick up to ${DATES_MAX_COUNT} days.`,
    next: (count) => `Next · ${count} ${plural(count, 'day', 'days')}`,
    pickDates: 'Pick some dates',
    backToDates: '‹ Change dates',
    timeHeading: 'What time works?',
    timeHint: (count) =>
      plural(
        count,
        'We’ll ask about this time range on the date you picked.',
        `We’ll ask about the same time range on all ${count} dates.`,
      ),
    creating: 'Creating…',
    createLink: 'Create link',
    createFailed: `Couldn’t create the link. ${TRY_AGAIN_LATER}`,
    invalidInput: 'Please check your input',
  },
  time: {
    rangeLabel: 'Time range',
    presets,
    custom: 'Custom',
    startTime: 'Start time',
    endTime: 'End time',
    dateOnly: 'Skip times — dates only',
  },
  share: {
    created: 'Your event link is ready',
    heading: 'Send this link to your group chat',
    body: (title) =>
      `People who open ${title ? `“${title}”` : 'it'} just enter a name and paint when they’re free.`,
    linkLabel: 'Event link',
    joinToo: 'Add my times too',
    share: 'Share',
    copied: 'Copied! Paste it into your group chat.',
    copyFailed: 'Couldn’t copy. Press and hold the link above to copy it.',
    shareTitle: (title) => (title ? `${title} · ${QUESTION}` : QUESTION),
    shareText: 'Press and hold to paint the times you’re free.',
  },
  event: {
    question: QUESTION,
    heading: (title) => `${title} · ${QUESTION}`,
    loadFailedTitle: 'Couldn’t load the event',
    loadFailedBody: 'Check your internet connection and try again.',
    notFoundBody: `Check that the link is right. Events are deleted ${EXPIRY_DAYS} days after their last date.`,
    expiredTitle: 'This event has ended',
    expiredBody: (title) => `The last date of “${title}” has passed. Please create a new event.`,
    joinedAs: (name) => `Joined as ${name}`,
    tabs: { mine: 'My times', all: 'Everyone’s times' },
    showResults: 'See results',
    editMine: 'Edit my times',
    badToken: 'Another device took over this response. Tap your name again.',
  },
  nameGate: {
    responded: (count) =>
      `${count} ${plural(count, 'person has', 'people have')} responded so far. `,
    hint: 'Enter your name and paint the times you’re free.',
    full: `This event is full (${RESPONDENTS_MAX} people). If you already responded, tap your name below.`,
    nameLabel: 'Your name',
    namePlaceholder: 'e.g. Alex',
    starting: 'Starting…',
    start: 'Start',
    taken: (name) => `“${name}” is already taken. If that’s you, you can keep editing.`,
    continueMine: 'Keep editing my response',
    useOtherName: 'Use another name',
    respondentsHeading: 'Already responded? Tap your name',
  },
  paint: {
    timeHint: {
      before: 'Paint the times you’re free — ',
      strong: 'press and hold, then drag',
      after: '. Tap a date to fill the whole day.',
    },
    dateHint: 'Tap every day that works. Tap again to clear it.',
    tapHint: 'To paint several cells at once, press and hold, then drag.',
    dragPraise: 'Nice! Paint all the times you’re free and you’re done.',
    paintDay: (date) => `Paint all of ${date}`,
    dateAvailable: (date) => `${date} works`,
    prevDates: 'Previous dates',
    nextDates: 'Next dates',
    hour: (hour) => `${hour}:00`,
    coachTitle: 'Press, hold, and drag',
    coachBody: 'Painting starts when the blue circle fills. A quick swipe just scrolls.',
  },
  results: {
    waiting:
      'Overlapping times show up once friends paint theirs. Send the link to your group chat.',
    bestHeading: 'These times work',
    noOverlap: 'No overlapping times yet',
    everyone: (total) => `All ${total}`,
    missing: (available, total, names) => `${available}/${total} · ${names} can’t make it`,
    heatHint: 'Darker means more people are free. Tap a cell to see who.',
    dateHint: 'Tap a date to see who’s free.',
    people: (count) => `${count} ${plural(count, 'person', 'people')}`,
    countShort: (count) => `${count}`,
    available: 'Free',
    unavailable: 'Can’t',
    noneUnavailable: 'Nobody',
    noneAvailable: 'Nobody',
  },
  respondents: {
    heading: (count) => `${count} responded`,
    meSuffix: ' (me)',
    claim: (name) => `Keep editing as ${name}`,
    confirmTitle: (name) => `Keep editing as “${name}”?`,
    confirmBody:
      'Only tap this if it’s really your response. Once you edit on this device, the device you used before can’t edit it anymore.',
    confirmYes: 'Yes, it’s mine',
  },
  createOwn: {
    prompt: 'Find a time for your next meetup with one link, too',
    link: 'Create an event',
  },
  feedback: {
    link: 'Send feedback',
    fieldLabel: 'Feedback',
    placeholder: 'Anything that bugged you, or anything you wish it had.',
    sending: 'Sending…',
    send: 'Send',
    sent: 'Thanks for your feedback.',
    failed: `Couldn’t send. ${TRY_AGAIN_LATER}`,
  },
  save: {
    retrying: 'Couldn’t save. Retrying',
    failed: 'Not saved · Retry',
  },
  errors: {
    eventFull: `This event is full (${RESPONDENTS_MAX} people).`,
    expired: 'This event has ended.',
    nameInvalid: `Use 1–${NAME_MAX_LENGTH} characters for your name.`,
    joinFailed: `Couldn’t start. ${TRY_AGAIN_LATER}`,
    claimed: 'You can keep editing now.',
    claimNotFound: 'There’s no response with that name.',
    claimFailed: `Couldn’t load that response. ${TRY_AGAIN_LATER}`,
  },
  preview: {
    badge: (count) =>
      count
        ? `${count} ${plural(count, 'person', 'people')} responded · ${PAINT_PLEASE}`
        : PAINT_PLEASE,
    description: (count) =>
      count
        ? `${count} ${plural(count, 'person has', 'people have')} responded. ${PAINT_PLEASE}.`
        : `${PAINT_PLEASE}. No sign-up — just enter a name.`,
  },
};
