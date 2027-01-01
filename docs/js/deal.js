// 「아이 눈으로 한 판」의 조각 나누기. 고른 눈에 가장 비슷해 보이는 두 색을 골라 섞는다. 화면과 시험이 같이 쓴다.
import { difference, hexToRgb } from "./color.js";

export const GOAL = 4, SIZE = 12;

export function closest(colors, eye) {
  let best;
  colors.forEach((a, i) => colors.slice(i + 1).forEach((b) => {
    const d = difference(hexToRgb(a.hex), hexToRgb(b.hex), eye);
    if (!best || d < best.d) best = { a, b, d };
  }));
  return best;
}

// 집을 색 4개, 가장 헷갈리는 색 4개, 나머지 색 4개. 색이 둘뿐이면 헷갈리는 색이 8개다.
export function deal(colors, eye, random = Math.random) {
  const { a, b } = closest(colors, eye), rest = colors.filter((c) => c !== a && c !== b);
  const list = Array.from({ length: SIZE }, (_, i) => (i < GOAL ? a : i < GOAL * 2 || !rest.length ? b : rest[i % rest.length]));
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return { goal: a, list };
}
