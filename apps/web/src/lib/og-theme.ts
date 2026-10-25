// 링크 미리보기 이미지(ImageResponse) 색. Satori는 CSS 변수를 읽지 못해 globals.css 라이트 토큰 값을 여기 그대로 옮겨 둔다.
// globals.css의 --bg, --fg, --muted, --accent, --line 값을 바꾸면 여기도 같이 바꾼다.

export const OG_COLORS = {
  bg: '#f4f6fa',
  surface: '#ffffff',
  fg: '#151a26',
  muted: '#5b6377',
  accent: '#2f55d4',
  accentInk: '#ffffff',
  line: '#d9deea',
} as const;
