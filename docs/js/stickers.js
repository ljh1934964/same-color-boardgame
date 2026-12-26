// 고른 게임의 색마다 붙일 표시를 A4 라벨지 한 장씩으로 만든다.
import { home } from "./site.js";
import { MARKS } from "./shapes.js";

const $ = (s) => document.querySelector(s);
const data = JSON.parse($("#games").textContent);
const sheet = $("[data-sheet]"), picks = document.querySelectorAll("[data-pick]"), size = $("[data-size]"), kind = document.getElementsByName("kind");
const asked = (new URLSearchParams(location.search).get("g") || "").split(",").filter((id) => data[id]);
const start = asked.length ? asked : home.list();
picks.forEach((p) => { p.checked = start.includes(p.value); });
const off = new Set(Object.entries(data).flatMap(([id, g]) => g.colors.filter((c) => !g.on.includes(c)).map((c) => `${id}/${c}`))); // 뺀 「게임/색」
const count = {};

export function mark(color, letter) {
  return letter
    ? `<svg viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="19.500" text-anchor="middle" font-size="21" font-weight="700">${color[0]}</text></svg>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true">${MARKS[color][1]}</svg>`;
}

function draw() {
  const ids = [...picks].filter((p) => p.checked).map((p) => p.value);
  const letter = [...kind].find((k) => k.checked).value === "letter", mm = +size.value;
  sheet.replaceChildren();
  sheet.style.setProperty("--mm", `${mm}mm`);
  $("[data-empty]").hidden = ids.length > 0;
  $("[data-print]").disabled = !ids.length;
  for (const id of ids) {
    const g = data[id], sec = document.createElement("section");
    count[id] ??= g.n;
    sec.innerHTML = `<header><h2>${g.name}</h2><label class="noprint">색마다 <input type="number" min="1" max="60" value="${count[id]}" inputmode="numeric"> 개</label></header>`;
    sec.querySelector("input").addEventListener("change", (e) => {
      count[id] = Math.min(60, Math.max(1, Math.round(+e.target.value) || 1));
      draw();
    });
    for (const c of g.colors) {
      const key = `${id}/${c}`, row = document.createElement("div");
      row.className = "row";
      row.classList.toggle("off", off.has(key));
      row.innerHTML = `<label><input type="checkbox" class="noprint" ${off.has(key) ? "" : "checked"}> <b>${c}</b> <span>${letter ? `글자 ${c[0]}` : MARKS[c][0]}</span></label><div class="cells">${off.has(key) ? "" : `<i>${mark(c, letter)}</i>`.repeat(count[id])}</div>`;
      row.querySelector("input").addEventListener("change", (e) => { off[e.target.checked ? "delete" : "add"](key); draw(); });
      sec.append(row);
    }
    sheet.append(sec);
  }
}
picks.forEach((p) => p.addEventListener("change", draw));
size.addEventListener("change", draw);
kind.forEach((k) => k.addEventListener("change", draw));
$("[data-print]").addEventListener("click", () => print());
draw();
