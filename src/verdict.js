// shortcut: 경계값은 공인 기준이 아니라 이 사이트가 정한 값, 실제 사용자 시험을 하면 바꾼다.
export const HARD = 10, CLOSE = 20;
export const verdict = (d) =>
  d < HARD ? { level: "hard", text: "거의 같은 색으로 보입니다" }
  : d < CLOSE ? { level: "close", text: "헷갈릴 수 있습니다" }
  : { level: "ok", text: "구별됩니다" };
