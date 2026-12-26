// 선물 고르기: 집에 이미 있는 게임을 빼고, 그 목록을 주소로 보낸다. # 뒤는 서버로 가지 않는다.
import { home } from "./site.js";

const $ = (s) => document.querySelector(s), rows = [...document.querySelectorAll("[data-id]")];
const known = new Set(rows.map((r) => r.dataset.id));
const sent = () => location.hash.slice(1).split(/,|%2C/i).filter((id) => known.has(id));
let have = [];

function draw() {
  have = location.hash.length > 1 ? sent() : home.list().filter((id) => known.has(id));
  for (const r of rows) r.hidden = have.includes(r.dataset.id);
  for (const g of document.querySelectorAll("[data-group]")) g.hidden = !g.querySelector("li:not([hidden])");
  const names = rows.filter((r) => r.hidden).map((r) => r.dataset.name);
  $("[data-have]").hidden = !names.length;
  $("[data-have]").textContent = `이 집에 이미 있는 게임: ${names.join(", ")}. 아래 목록에서 뺐습니다.`;
}
addEventListener("hashchange", draw);
draw();

$("[data-share]").addEventListener("click", async () => {
  const url = `${location.origin}${location.pathname}${have.length ? `#${have.join(",")}` : ""}`, say = $("[data-shared]");
  try {
    if (navigator.share) await navigator.share({ title: document.title, url });
    else { await navigator.clipboard.writeText(url); say.textContent = "주소를 복사했습니다. 메신저에 붙여 넣으세요."; }
  } catch (e) {
    if (e.name !== "AbortError") say.textContent = `복사하지 못했습니다. 이 주소를 보내세요: ${url}`;
  }
});
