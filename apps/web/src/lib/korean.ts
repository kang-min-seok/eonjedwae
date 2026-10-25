// 한국어 조사 고르기. 이름 뒤에 받침 유무에 맞는 조사(이/가, 으로/로)를 붙여 "지민이 있어요", "서연으로" 같은 문장을 만든다.
// 한글이 아닌 글자로 끝나면 받침을 알 수 없어 "이(가)"처럼 둘 다 쓴다.

const HANGUL_FIRST = 0xac00;
const HANGUL_LAST = 0xd7a3;
const FINAL_CONSONANTS = 28;
const NO_FINAL = 0;
/** 받침 ㄹ — '으로'가 아니라 '로'를 붙인다(서울로) */
const FINAL_RIEUL = 8;
const EURO = '으로';

function finalConsonantIndex(word: string): number | null {
  const code = word.codePointAt(word.length - 1);
  if (code === undefined || code < HANGUL_FIRST || code > HANGUL_LAST) return null;
  return (code - HANGUL_FIRST) % FINAL_CONSONANTS;
}

/** particle('지민', '이', '가') → '이' */
export function particle(word: string, afterConsonant: string, afterVowel: string): string {
  const final = finalConsonantIndex(word);
  if (final === null) return `${afterConsonant}(${afterVowel})`;
  if (final === NO_FINAL || (afterConsonant === EURO && final === FINAL_RIEUL)) return afterVowel;
  return afterConsonant;
}

/** withParticle('지민', '이', '가') → '지민이' */
export function withParticle(word: string, afterConsonant: string, afterVowel: string): string {
  return `${word}${particle(word, afterConsonant, afterVowel)}`;
}
