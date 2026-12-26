// 말 모양과 표시 기호. 모두 직접 그린 도형이다. 색은 currentColor 로 받는다.
const C = 'fill="currentColor"', W = 'fill="#f1ecdf"';
export const SHAPES = {
  apple: `<path ${C} d="M24 13c9-5 19 2 18 13S33 45 24 42C15 45 7 37 6 26S15 8 24 13z"/><path d="M24 13c0-5 3-8 7-9" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/>`,
  banana: `<path ${C} d="M7 9c1 16 9 25 25 26l10-1c2 0 2 3 0 4-14 8-32 5-38-11-2-6-2-12-1-18z"/><path d="M3 9h5M40 34l4 3" stroke="#222" stroke-width="4" stroke-linecap="round"/>`,
  strawberry: `<path ${C} d="M24 13c8-6 19-2 17 9-2 10-10 18-17 23C17 40 9 32 7 22 5 11 16 7 24 13z"/><path d="M24 13l-9-6 7 1 2-6 2 6 7-1z" fill="#222"/><path d="M16 21v3M24 19v3M32 21v3M20 28v3M28 28v3M24 35v3" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
  lime: `<path ${C} d="M2 24c3 0 4-2 6-5C14 9 34 9 40 19c2 3 3 5 6 5-3 0-4 2-6 5-6 10-26 10-32 0-2-3-3-5-6-5z"/>`,
  plum: `<circle ${C} cx="24" cy="28" r="17"/><path d="M24 11c-7 9-7 24 0 34" fill="none" stroke="#0005" stroke-width="2.5"/><path d="M24 11V3" stroke="#222" stroke-width="3" stroke-linecap="round"/>`,
  pear: `<path ${C} d="M24 9c6 0 7 5 8 11 1 5 8 8 8 15 0 8-8 11-16 11S8 43 8 35c0-7 7-10 8-15 1-6 2-11 8-11z"/><path d="M24 9c0-4 1-6 4-7" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/>`,
  token: `<circle ${C} cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="12" fill="none" stroke="#0004" stroke-width="2"/>`,
  tile: `<rect ${C} x="6" y="6" width="36" height="36" rx="5"/><path d="M7 38v-1a4 4 0 0 0 4 4h27a4 4 0 0 0 4-4v2a5 5 0 0 1-5 5H11a4 4 0 0 1-4-6z" fill="#0004"/>`,
  number: `<rect ${W} x="9" y="3" width="30" height="42" rx="4"/><path ${C} d="M17 9h15v5h-9v5c7-2 12 1 12 7 0 7-7 10-14 8v-5c4 1 8 0 8-3 0-4-6-4-12-1z"/><circle cx="24" cy="39" r="3" fill="none" stroke="#0003" stroke-width="1.5"/>`,
  hex: `<path ${C} d="M24 3l18 10.500v21L24 45 6 34.500v-21z"/>`,
  gem: `<path ${C} d="M14 6h20l9 12-19 25L5 18z"/><path d="M5 18h38M14 6l10 12L34 6M24 18v25" fill="none" stroke="#0005" stroke-width="1.5"/>`,
  card: `<rect x="8" y="2" width="32" height="44" rx="4" fill="#fff"/><rect ${C} x="11" y="5" width="26" height="38" rx="2"/><ellipse cx="24" cy="24" rx="8" ry="13" fill="#fff" transform="rotate(25 24 24)"/>`,
  pawn: `<path ${C} d="M24 4a9 9 0 0 1 6 15.700c4 4 6 11 7 19.300H11c1-8.3 3-15.3 7-19.300A9 9 0 0 1 24 4zM8 39h32v6H8z"/>`,
  poly: `<path ${C} d="M17 2h14v15h15v14H31v15H17V31H2V17h15z"/><path d="M17 17h14v14H17z" fill="none" stroke="#fff6" stroke-width="1.5"/>`,
  block: `<path fill="#c89a5b" d="M3 17h42v14H3z"/><path d="M3 21c14 3 28-3 42 0M3 27c14-3 28 3 42 0" fill="none" stroke="#0003"/>`,
  qwirkle: `<rect x="4" y="4" width="40" height="40" rx="5" fill="#191919"/><path ${C} d="M24 9l4.5 10.500L39 24l-10.5 4.500L24 39l-4.5-10.500L9 24l10.5-4.500z"/>`,
  train: `<path ${C} d="M3 16h42v18H3z"/><path d="M8 20h7v7H8zM20 20h7v7h-7zM32 20h7v7h-7z" fill="#0004"/><path d="M8 34h7v4H8zM33 34h7v4h-7z" fill="#222"/>`,
  house: `<path ${C} d="M24 5l19 16v23H5V21z"/><path d="M5 21h38" stroke="#0003" stroke-width="2"/>`,
  snake: `<path d="M2 34c8 0 8-20 22-20s14 20 22 20" fill="none" stroke="currentColor" stroke-width="15"/><path d="M17 17l3 9M28 17l-1 9" stroke="#0004" stroke-width="2"/>`,
  cube: `<path ${C} d="M24 3l19 10v22L24 45 5 35V13z"/><path d="M5 13l19 10 19-10M24 23v22" fill="none" stroke="#0005" stroke-width="1.5"/>`,
  candy: `<path ${C} d="M3 9h42v30H3z"/><path d="M3 9h42v4H3z" fill="#fff6"/>`,
  set: `<rect x="3" y="6" width="42" height="36" rx="4" fill="#fff"/><path ${C} d="M12 11l5 13-5 13-5-13zM24 11l5 13-5 13-5-13zM36 11l5 13-5 13-5-13z"/>`,
  firework: `<rect x="8" y="2" width="32" height="44" rx="3" fill="#1b2440"/><path d="M24 11v26M11 24h26M15 15l18 18M33 15L15 33" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
};

// 색마다 정한 표시. 흑백으로 뽑아도 갈리도록 모양만 쓴다.
export const MARKS = {
  빨강: ["동그라미", '<circle cx="12" cy="12" r="9"/>'],
  주황: ["반달", '<path d="M3 15a9 9 0 0 1 18 0z"/>'],
  노랑: ["세모", '<path d="M12 2.500L22 20.500H2z"/>'],
  초록: ["더하기", '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'],
  파랑: ["네모", '<path d="M3.5 3.500h17v17h-17z"/>'],
  보라: ["별", '<path d="M12 2l3 7 7.5.6-5.7 5 1.8 7.400L12 18l-6.6 4 1.8-7.4-5.7-5L9 9z"/>'],
  검정: ["막대", '<path d="M2.5 9h19v6h-19z"/>'],
  하양: ["고리", '<circle cx="12" cy="12" r="7.5" fill="none" stroke="#000" stroke-width="3"/>'],
  갈색: ["물결", '<path d="M2 14c3-7 7-7 10-2s7 5 10-2" fill="none" stroke="#000" stroke-width="4.5"/>'],
  분홍: ["하트", '<path d="M12 21C2 13 2 4 8 4c2.5 0 4 2 4 3 0-1 1.5-3 4-3 6 0 6 9-4 17z"/>'],
  베이지: ["점 둘", '<circle cx="6.5" cy="12" r="4.5"/><circle cx="17.5" cy="12" r="4.5"/>'],
};
