// AI가 추천한 글에서 게임 이름을 찾는다. 글은 기기 밖으로 보내지 않는다.

// 띄어쓰기와 문장부호가 달라도 같은 이름으로 본다. 다른 낱말의 끝에 붙은 것(커플젠가)은 뺀다.
const pattern = (name) => {
  const chars = [...name.toLowerCase().replace(/[^가-힣a-z0-9]/g, "")];
  return `(?<![가-힣a-z0-9])${chars.join("[\\s!'’.:()-]*")}${/[a-z0-9]/.test(chars.at(-1)) ? "(?![a-z0-9])" : ""}`;
};
// 뒤에 이런 말이 붙으면 색 구성이 다를 수 있는 다른 판이라 살펴본 게임으로 치지 않는다.
const EDITION = "(?:[\\s(:]{0,3}(주니어|키즈|미니|포켓몬|크리스마스|3d))?";

// 게임 하나를 가리키는 이름들. 「세트」는 "7개 세트"처럼 흔한 말이라 혼자 쓰이면 게임으로 읽지 않는다.
export const namesOf = (g) => [...new Set([
  g.name.replace(/\s*\(.*\)/, ""), ...g.slugs.map((s) => s.replace(/-\d+$/, "").replace(/-/g, " ")), ...(g.find || []),
])].filter((n) => n !== "세트");

// known: [{ id, names }], others: 아직 살펴보지 못한 게임 이름. 긴 이름부터 찾아 「티켓 투 라이드: 유령 열차」가 「티켓 투 라이드」로 잡히지 않게 한다.
export function findGames(text, known, others = []) {
  const names = [...known.flatMap((g) => g.names.map((name) => ({ name, id: g.id }))), ...others.map((name) => ({ name }))]
    .sort((a, b) => b.name.length - a.name.length);
  const ids = new Set(), unknown = new Set();
  let rest = text.toLowerCase();
  for (const { name, id } of names)
    rest = rest.replace(new RegExp(pattern(name) + (id ? EDITION : "()"), "g"), (all, edition) => {
      if (!id) unknown.add(name);
      else if (edition) unknown.add(`${name} ${edition.toUpperCase()}`);
      else ids.add(id);
      return "\n";
    });
  return { ids: [...ids], unknown: [...unknown] };
}
