// 아이 눈으로 한 판: 부모가 아이 눈에 보이는 색만으로 조각을 집어 보고, 표시를 붙인 뒤 다시 집어 본다.
import { setEye } from "./site.js";
import { hexToRgb, rgbToHex, simulate } from "./color.js";
import { GOAL, deal } from "./deal.js";
import { MARKS } from "./shapes.js";

const box = document.querySelector("[data-play]"), $ = (s) => box.querySelector(s);
const games = JSON.parse(document.querySelector("#play-games").textContent), root = document.documentElement;
const board = $("[data-board]"), goalText = $("[data-goal]"), hint = $("[data-hint]"), told = $("[data-told]"), next = $("[data-next]");
const end = (s) => ((s.charCodeAt(s.length - 1) - 0xac00) % 28 ? "이었습니다" : "였습니다");
const button = (text, job, line) => Object.assign(document.createElement("button"), { type: "button", className: line ? "btn line" : "btn", textContent: text, onclick: job });

// 주소에 게임이 없으면 이번 주 차례인 게임을 낸다. 일요일마다 다음 게임으로 넘어간다.
const week = Math.max(0, Math.floor((Date.now() - Date.parse("2026-12-20T00:00+09:00")) / 6048e5));
let game = games[week % games.length], first = 0;

function round(marked) {
  const eye = root.dataset.eye, { goal, list } = deal(game.colors, eye), picked = new Set();
  box.classList.remove("open");
  goalText.textContent = `${game.name}, ${goal.name} ${GOAL}개만 집어 보세요`;
  hint.textContent = marked ? `아이 눈 그대로, 표시만 붙였습니다. ${goal.name}에는 ${MARKS[goal.name][0]} 표시가 있습니다.` : "지금 보이는 색은 아이 눈에 보이는 색입니다.";
  told.textContent = "";
  next.replaceChildren();
  board.replaceChildren(...list.map((c, i) => {
    const b = document.createElement("button"), kid = rgbToHex(simulate(hexToRgb(c.hex), eye));
    b.type = "button";
    b.style.cssText = `color:${kid};--turn:${Math.round(Math.random() * 24 - 12)}deg`;
    b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-label", `조각 ${i + 1}${marked ? `, ${MARKS[c.name][0]} 표시` : ""}`);
    b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#s-${c.shape}"/></svg>${marked ? `<i><svg viewBox="0 0 24 24" aria-hidden="true">${MARKS[c.name][1]}</svg></i>` : ""}`;
    b.onclick = () => {
      if (box.classList.contains("open")) return;
      picked[picked.has(i) ? "delete" : "add"](i);
      b.setAttribute("aria-pressed", picked.has(i));
      if (picked.size === GOAL) open(marked, goal, list, picked);
    };
    return b;
  }));
}

function open(marked, goal, list, picked) {
  const wrong = [...picked].map((i) => list[i]).filter((c) => c !== goal), right = GOAL - wrong.length;
  box.classList.add("open");
  [...board.children].forEach((b, i) => {
    b.style.color = list[i].hex;
    b.classList.toggle("miss", picked.has(i) && list[i] !== goal);
    b.setAttribute("aria-label", `${list[i].name}${picked.has(i) ? ", 집은 조각" : ""}`);
  });
  hint.textContent = "이제 내 눈에 보이는 색입니다.";
  if (!marked) {
    first = right;
    const names = [...new Set(wrong.map((c) => c.name))].join(", ");
    told.textContent = wrong.length ? `${goal.name}은 ${right}개뿐이고 나머지는 ${names}${end(names)}.` : `${GOAL}개 모두 맞혔습니다. 한눈에 보였나요, 하나씩 견줘 보셨나요? 아이는 차례마다 이렇게 골라야 합니다.`;
    next.append(button("표시를 붙이고 다시 집기", () => round(true)));
  } else {
    told.textContent = `표시 없이 ${first}개, 표시를 붙이고 ${right}개를 맞혔습니다. 아이 눈은 그대로이고 바뀐 것은 표시뿐입니다.`;
    const print = Object.assign(document.createElement("a"), { className: "btn", href: new URL(`../stickers/?g=${game.id}`, import.meta.url), textContent: "이 표시 인쇄하기" });
    next.append(print, button("가족에게 이 한 판 보내기", share, true), button("다른 게임으로", () => choose(games[(games.indexOf(game) + 1) % games.length]), true));
  }
}

async function share() {
  const url = new URL(`../play/#${game.id}/${root.dataset.eye}`, import.meta.url).href;
  const text = `색을 구별하기 어려운 아이 눈으로 ${game.name} 조각을 집어 보는 한 판이에요.`;
  try {
    if (navigator.share) await navigator.share({ title: "아이 눈으로 한 판", text, url });
    else { await navigator.clipboard.writeText(`${text} ${url}`); told.textContent = "주소를 복사했습니다. 보낼 곳에 붙여 넣으세요."; }
  } catch (e) {
    if (e.name !== "AbortError") told.textContent = `이 주소를 보내 주세요: ${url}`;
  }
}

function choose(g) {
  game = g;
  for (const b of document.querySelectorAll("[data-choose]")) b.setAttribute("aria-pressed", b.dataset.choose === g.id);
  round(false);
}

function fromLink() {
  const [id, eye] = location.hash.slice(1).split("/"), g = games.find((x) => x.id === id);
  if (/^(deutan|protan)6?$/.test(eye || "")) setEye(eye.replace("6", ""), eye.endsWith("6"));
  choose(g || game);
}
document.addEventListener("eye", () => round(false));
addEventListener("hashchange", fromLink);
for (const b of document.querySelectorAll("[data-choose]")) b.addEventListener("click", () => { choose(games.find((g) => g.id === b.dataset.choose)); box.scrollIntoView({ block: "start" }); });
fromLink();
