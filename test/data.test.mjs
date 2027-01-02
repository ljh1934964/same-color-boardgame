// 게임 자료와 만들어진 페이지가 서로 맞는지 본다.  node build.mjs 다음에 돌린다.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { games, PALETTE } from "../data/games.mjs";
import { MARKS, SHAPES } from "../src/shapes.js";

const at = (p) => new URL(`../${p}`, import.meta.url);
const week = JSON.parse(readFileSync(at("data/week.json"), "utf8"));
const ids = games.map((g) => g.id), slugs = games.flatMap((g) => g.slugs);
assert.equal(new Set(ids).size, ids.length, "게임 id 중복");
assert.equal(new Set(slugs).size, slugs.length, "GenRank 항목 중복");
for (const g of games) {
  assert.ok(["yes", "part", "no"].includes(g.need) && g.use && g.cue && g.act && g.src.length, g.id);
  assert.ok(g.src.every(([t, u]) => t && u.startsWith("https://")), `${g.id} 출처`);
  assert.ok([g.shape].flat().every((s) => SHAPES[s]), `${g.id} 모양`);
  assert.ok(!Array.isArray(g.shape) || g.shape.length === g.colors.length, `${g.id} 모양 수`);
  for (const c of g.colors) assert.ok(MARKS[c.split("#")[0]] && PALETTE[c.split("#")[0]], `${g.id} ${c}`);
  if (g.need !== "no" && g.colors.length) assert.ok(g.n >= 1, `${g.id} 표시 개수`);
  const html = readFileSync(at(`docs/g/${g.id}/index.html`), "utf8");
  assert.ok(html.includes("출처: ") && html.includes(week.week) && html.includes("https://www.genrank.com/ko-kr/e/"), `${g.id} GenRank 출처`);
  assert.ok(existsSync(at(`docs/og/g-${g.id}.png`)), `${g.id} 공유 그림`);
}
for (const q of week.questions) for (const a of q.answers) assert.ok(a.games.every((id) => ids.includes(id)));

const f = week.found, red = [...f.marks].filter((m) => m === "1" || m === "2").length, said = [...f.marks].filter((m) => m > "1").length;
assert.deepEqual([f.marks.length, red, said], [f.answers, f.risky, f.access], "그림 조각 수");
for (const e of ["", "gift/"]) assert.ok(readFileSync(at(`docs/${e}index.html`), "utf8").includes('data-id="rummikub"'));
assert.deepEqual(JSON.parse(readFileSync(at("docs/known.json"), "utf8")).questions.length, week.questions.length, "추천 글 자료");

// 공개되는 파일에 API 키나 받은 답의 원문이 섞이지 않았는지
const walk = (d) => readdirSync(at(d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
for (const f of [...walk("docs"), ...walk("data"), ...walk("src")].filter((f) => /\.(html|m?js|json|css|xml|txt)$/.test(f))) {
  const s = readFileSync(at(f), "utf8");
  assert.ok(!/Bearer\s+[\w-]{12}|GENRANK_API_KEY=\S/.test(s) && !s.includes("response_text"), f);
}

// 첫 화면에 느림·실패 안내와 다시 시도 단추가 화면 요소로 있어야 한다.
const first = readFileSync(at("docs/index.html"), "utf8");
assert.match(first, /<p[^>]* data-slow[^>]* hidden>[^<]+<\/p>/, "느림 안내");
assert.match(first, /<div data-fail role="alert" hidden>[\s\S]*?<button[^>]* data-retry>다시 시도<\/button>/, "실패 안내와 다시 시도");
assert.match(first, /<div data-empty hidden>[\s\S]*?href="#games"/, "게임을 못 찾았을 때 이어서 할 일");
assert.ok(first.indexOf('id="games"') < first.indexOf('class="found"'), "게임 목록이 통계보다 먼저");

console.log(`자료 시험 통과 (게임 ${games.length}개)`);
