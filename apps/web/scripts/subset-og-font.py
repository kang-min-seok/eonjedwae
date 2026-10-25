# 링크 미리보기(opengraph-image)용 한글 폰트를 만든다. Noto Sans KR 가변 폰트를 Bold(700) 고정 폰트로 바꾸고,
# KS X 1001 한글 2,350자 + ASCII + 몇몇 문장 부호만 남겨 src/app/fonts/og-bold.ttf로 저장한다(ImageResponse는 ttf/otf/woff만 받는다).
#
# 사용법: python apps/web/scripts/subset-og-font.py <NotoSansKR-VF.ttf 경로>
# 필요: pip install fonttools

import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

BOLD_WEIGHT = 700
HANGUL_FIRST = 0xAC00
HANGUL_LAST = 0xD7A3
KS_X_1001_BYTES = 2
ASCII_FIRST = 0x20
ASCII_LAST = 0x7E
EXTRA_CHARS = "·…‘’“”~"
OUTPUT = Path(__file__).resolve().parent.parent / "src" / "app" / "fonts" / "og-bold.ttf"


def ks_x_1001_hangul() -> list[int]:
    """EUC-KR 2바이트로 인코딩되는 한글 음절 = KS X 1001 완성형 2,350자.
    파이썬 euc-kr 코덱은 나머지 음절을 8바이트 조합 시퀀스로 인코딩하므로 길이로 거른다."""
    return [
        code
        for code in range(HANGUL_FIRST, HANGUL_LAST + 1)
        if len(chr(code).encode("euc-kr")) == KS_X_1001_BYTES
    ]


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("usage: subset-og-font.py <NotoSansKR-VF.ttf>")
    font = TTFont(sys.argv[1])
    bold = instancer.instantiateVariableFont(font, {"wght": BOLD_WEIGHT})
    unicodes = [*range(ASCII_FIRST, ASCII_LAST + 1), *ks_x_1001_hangul(), *map(ord, EXTRA_CHARS)]
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=unicodes)
    subsetter.subset(bold)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    bold.save(OUTPUT)
    print(f"{OUTPUT} ({OUTPUT.stat().st_size // 1024} KB, {len(unicodes)} chars)")


if __name__ == "__main__":
    main()
