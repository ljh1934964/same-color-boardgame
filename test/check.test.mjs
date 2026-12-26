// 붙여 넣은 글에서 게임 이름 찾기
import assert from "node:assert/strict";
import { games } from "../data/games.mjs";
import { findGames, namesOf } from "../src/check.js";

const known = games.map((g) => ({ id: g.id, names: namesOf(g) }));
const others = ["할리갈리 주니어", "티켓 투 라이드: 유령 열차"];
const find = (s) => { const r = findGames(s, known, others); return [r.ids.sort().join(), r.unknown.join()]; };

assert.deepEqual(find("**루미큐브(Rummikub)**와 블로커스를 추천해요."), ["blokus,rummikub", ""]);
assert.deepEqual(find("펭귄얼음깨기, 다빈치코드!"), ["da-vinci-code,penguin-trap", ""], "띄어쓰기가 달라도 찾는다");
assert.deepEqual(find("할리갈리 주니어"), ["", "할리갈리 주니어"], "다른 판은 살펴본 게임이 아니다");
assert.deepEqual(find("카탄 주니어와 카탄"), ["catan", "카탄 주니어"]);
assert.deepEqual(find("티켓 투 라이드: 유령 열차"), ["", "티켓 투 라이드: 유령 열차"]);
assert.deepEqual(find("커플젠가 7개 세트"), ["", ""], "낱말 일부나 흔한 말은 게임이 아니다");
assert.deepEqual(find("- 세트 (SET)"), ["set", ""]);
assert.deepEqual(find("unopened"), ["", ""]);
assert.deepEqual(find(""), ["", ""]);
for (const g of known) assert.ok(findGames(g.names[0] === "세트" ? "세트 (SET)" : `${g.names[0]}`, known).ids.includes(g.id), g.id);
const t = performance.now();
findGames("루미 큐브 ((((    ".repeat(3000), known, others);
assert.ok(performance.now() - t < 2000, "긴 글도 멈추지 않는다");
console.log("추천 글 확인 시험 통과");
