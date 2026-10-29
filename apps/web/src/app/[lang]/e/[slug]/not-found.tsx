// 없는 모임 주소일 때 보여 주는 화면. 지워졌거나(마지막 날짜 30일 뒤 삭제) 잘못된 링크라고 안내하고 새로 만들기로 보낸다.

import { getMessages } from '@/lib/i18n/server';
import { NewEventLink, StatusMessage } from '@/components/ui/status-message';

export default async function EventNotFound() {
  const { common, event } = await getMessages();
  return (
    <StatusMessage title={common.eventGone} body={event.notFoundBody} action={<NewEventLink />} />
  );
}
