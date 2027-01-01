import assert from "node:assert/strict";
import { games, PALETTE } from "../data/games.mjs";
import { GOAL, SIZE, closest, deal } from "../src/deal.js";

const colors = (g) => g.colors.map((c) => { const [name, hex] = c.split("#"); return { name, hex: hex ? `#${hex}` : PALETTE[name] }; });
for (const g of games.filter((x) => x.colors.length > 1))
  for (const eye of ["deutan", "protan", "deutan6", "protan6"]) {
    const list = colors(g), { a, b } = closest(list, eye), d = deal(list, eye);
    assert.equal(d.list.length, SIZE);
    assert.equal(d.goal, a);
    assert.equal(d.list.filter((c) => c === a).length, GOAL, g.id);
    assert.equal(d.list.filter((c) => c === b).length, list.length > 2 ? GOAL : SIZE - GOAL, g.id);
  }
const uno = closest(colors(games.find((g) => g.id === "uno")), "deutan");
assert.deepEqual([uno.a.name, uno.b.name], ["빨강", "초록"]);
console.log("아이 눈으로 한 판 시험 통과");
