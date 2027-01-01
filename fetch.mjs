// GenRank API에서 이번 주 자료를 받아 화면에 쓰는 만큼만 data/week.json 에 남긴다.  node fetch.mjs
// 응답은 cache/ 에 저장해 다시 쓰므로, 새 측정 주가 나왔을 때만 새로 부른다.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { games } from "./data/games.mjs";

const BASE = "https://www.genrank.com/api/v2", CATEGORY = "products-baby-boardgames", WEEKS = 4;
const here = (p) => new URL(p, import.meta.url);

function key() {
  if (process.env.GENRANK_API_KEY) return process.env.GENRANK_API_KEY;
  for (const f of ["./.env", "../.env"])
    if (existsSync(here(f))) {
      const m = readFileSync(here(f), "utf8").match(/^GENRANK_API_KEY=(.+)$/m);
      if (m) return m[1].trim();
    }
  throw new Error("GENRANK_API_KEY가 없습니다. .env.example을 보고 .env를 만들어 주세요.");
}

async function get(path, { cache = true, optional = false } = {}) {
  const f = here(`./cache/${createHash("sha1").update(path).digest("hex").slice(0, 16)}.json`);
  if (cache && existsSync(f)) return JSON.parse(readFileSync(f, "utf8")).body;
  await new Promise((r) => setTimeout(r, 2500)); // 1분 30회 제한
  const res = await fetch(BASE + path, { headers: { Authorization: `Bearer ${key()}` }, signal: AbortSignal.timeout(30000) });
  if (res.status === 404 && optional) return null;
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  const body = await res.json();
  mkdirSync(here("./cache/"), { recursive: true });
  writeFileSync(f, JSON.stringify({ path, body }));
  return body;
}

const sunday = (week, back) => new Date(Date.parse(week) - back * 7 * 864e5).toISOString().slice(0, 10);

// 측정 주는 저장본을 쓰지 않고 매번 확인한다.
const latest = (await get(`/categories/${CATEGORY}/rankings?language=ko&limit=1`, { cache: false })).week_start;
const ranking = await get(`/categories/${CATEGORY}/rankings?language=ko&limit=100&week=${latest}`);
const list = (await get(`/categories/${CATEGORY}/questions?language=ko&week=${latest}`)).questions;
const byslug = new Map(games.flatMap((g) => g.slugs.map((s) => [s, g])));

const questions = [], all = [];
for (const q of list) {
  for (let back = 0; back < WEEKS; back++) {
    const week = sunday(latest, back);
    const r = await get(`/questions/${q.slug}/results?language=ko&week=${week}`, { optional: true });
    if (!r) continue;
    const answers = r.responses.filter((x) => x.response_text).map((x) => ({
      ai: r.models.find((m) => m.model_id === x.model_id)?.name ?? x.model_id,
      games: [...new Set(x.entities.map((e) => byslug.get(e.slug)?.id).filter(Boolean))],
      text: x.response_text,
    }));
    all.push(...answers);
    if (!back) questions.push({ slug: q.slug, text: q.text, answers: answers.map(({ ai, games }) => ({ ai, games })) });
  }
}

// 「색각이상이 있어도 할 수 있는가」를 짚은 답만 센다. 색 이름 익히기를 권한 답은 넣지 않는다.
const ACCESS = /색각|색약|색맹|색을? ?(?:잘 )?(?:구별|구분)하기 (?:어려|힘)|색(?:이|을) (?:안|못) /;
// 색 익히기나 색 구별을 장점으로 든 답. 되묻는 문장과 색각이상을 짚은 줄은 뺀다.
const LEARN = /색(?:깔|상)?(?:[ ,·]|과|와|이나|을|의|이)*(?:[가-힣]{1,4}[ ,·]*){0,2}?(?:인지|익히|익힐|배우|배울|학습|감각|구별|구분)/;
const learns = (a) => LEARN.test(a.text.split("\n").filter((l) => !/있나요|색각|색약|색맹|기호로/.test(l)).join("\n"));
const need = new Set(games.filter((g) => g.need === "yes").map((g) => g.id));
const risky = all.filter((a) => a.games.some((id) => need.has(id)));
const found = {
  from: sunday(latest, WEEKS - 1), to: latest, answers: all.length,
  color: all.filter((a) => a.text.includes("색")).length,
  access: all.filter((a) => ACCESS.test(a.text)).length,
  learn: all.filter(learns).length,
  risky: risky.length,
  riskyAccess: risky.filter((a) => ACCESS.test(a.text)).length,
};
// 답 하나에 한 글자: 0 막히는 게임을 권하지 않음, 1 권함, 2 권하면서 색각이상을 짚음, 3 권하지 않고 색각이상을 짚음
found.marks = all.map((a) => { const bad = risky.includes(a), said = ACCESS.test(a.text); return said ? (bad ? 2 : 3) : +bad; }).join("");
// 막히는 게임마다 권한 답이 몇 편인지
found.games = [...need].map((id) => ({ id, answers: all.filter((a) => a.games.includes(id)).length })).filter((x) => x.answers).sort((a, b) => b.answers - a.answers);
const ranks = {};
for (const r of ranking.rankings) {
  const g = byslug.get(r.slug);
  if (g && !ranks[g.id]) ranks[g.id] = { rank: r.rank, prev: r.previous_rank, slug: r.slug, name: r.name };
}
// 붙여 넣은 글에서 알아볼, 아직 살펴보지 못한 게임 이름. 회사 이름과, 다른 뜻으로도 쓰이는 두 글자 이름은 뺀다.
const others = [...new Set(ranking.rankings.filter((r) => !byslug.has(r.slug) && r.name !== "코리아보드게임즈").map((r) => r.name.replace(/\s*\(.*\)/, "")))].filter((n) => n.replace(/\s/g, "").length > 2);
const unchecked = ranking.rankings.slice(0, 40).filter((r) => !byslug.has(r.slug)).map((r) => ({ name: r.name, slug: r.slug }));
writeFileSync(here("./data/week.json"), JSON.stringify({ week: latest, category: CATEGORY, total: ranking.total, ranks, questions, found, unchecked, others }, null, 1) + "\n");
console.log(latest, found, `질문 ${questions.length}개, 게임 ${Object.keys(ranks).length}/${games.length}개`);
if (process.argv.includes("--show")) for (const a of all) { const m = a.text.match(new RegExp(".{0,60}(?:" + ACCESS.source + ").{0,60}")); if (m) console.log("-", a.ai, m[0]); }
