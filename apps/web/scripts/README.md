# apps/web/scripts

웹 앱 보조 스크립트. 빌드에 자동으로 끼지 않고, 필요할 때 손으로 돌린다.

## `subset-og-font.py` — 링크 미리보기용 한글 폰트

`src/lib/event-og-image.tsx`(모임 미리보기 이미지)가 쓰는 `src/app/fonts/og-bold.ttf`를 만든다. `ImageResponse`(Satori)는 woff2와 가변 폰트를 못 읽고, 한글 전체 폰트는 수 MB라서 굵기를 하나로 고정하고 글자를 줄인다.

- 원본: Noto Sans KR 가변 폰트(`NotoSansKR-VF.ttf`, SIL Open Font License 1.1 — 서브셋·동봉 가능). Windows는 `C:\Windows\Fonts`에 있고, 없으면 Google Fonts에서 받는다.
- 결과: Bold(700) 고정, KS X 1001 한글 2,350자 + ASCII + `·…‘’“”~` (약 480KB). 이 밖의 글자(예: 똠, 햏)는 미리보기에서 빈 칸으로 나온다.

```bash
pip install fonttools
python apps/web/scripts/subset-og-font.py "C:/Windows/Fonts/NotoSansKR-VF.ttf"
```

같은 일을 `pyftsubset`만으로 하려면(가변 폰트를 먼저 고정 굵기로 바꾼 뒤):

```bash
fonttools varLib.instancer NotoSansKR-VF.ttf wght=700 -o NotoSansKR-Bold.ttf
pyftsubset NotoSansKR-Bold.ttf --unicodes-file=ks-x-1001.txt --layout-features='*' --output-file=og-bold.ttf
```

`ks-x-1001.txt`는 스크립트의 `ks_x_1001_hangul()`이 고르는 코드 포인트 목록이다. 파이썬 `euc-kr` 코덱은 KS X 1001에 없는 음절도 8바이트 조합 시퀀스로 인코딩하므로, **2바이트로 인코딩되는 음절만** 골라야 2,350자가 된다.
