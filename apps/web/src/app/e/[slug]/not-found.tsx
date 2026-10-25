// 없는 모임 주소일 때 보여 주는 화면. 지워졌거나(마지막 날짜 30일 뒤 삭제) 잘못된 링크라고 안내하고 새로 만들기로 보낸다.

import { NewEventLink, StatusMessage } from '@/components/ui/status-message';

export default function EventNotFound() {
  return (
    <StatusMessage
      title="없거나 기간이 끝난 모임이에요"
      body="링크가 맞는지 확인해 주세요. 마지막 날짜에서 30일이 지난 모임은 지워져요."
      action={<NewEventLink />}
    />
  );
}
