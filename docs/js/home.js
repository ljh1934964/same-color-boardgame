// 첫 화면: 붙여 넣은 AI 추천 글에서 게임을 찾아 나눠 보여 준다.
import { store } from "./site.js";
import { findGames } from "./check.js";
import "./play.js";

const $ = (s) => document.querySelector(s);
const box = $("[data-ask]"), out = $("[data-result]"), say = $("[data-say]"), sample = $("[data-sample]");
const slowBox = $("[data-slow]"), failBox = $("[data-fail]"), emptyBox = $("[data-empty]");
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// 게임 자료는 첫 화면이 뜬 뒤 따로 받는다. 늦으면 느림 안내를, 실패하면 실패 안내와 「다시 시도」를 보여 준다.
let data, retry;
async function load(again) {
  failBox.hidden = emptyBox.hidden = true;
  if (data) return true;
  out.replaceChildren();
  say.textContent = "";
  const slow = setTimeout(() => { slowBox.hidden = false; }, 1200);
  try {
    const res = await fetch("known.json", { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
    return true;
  } catch (e) {
    console.warn("known.json", e);
    retry = again;
    failBox.hidden = false;
    return false;
  } finally { clearTimeout(slow); slowBox.hidden = true; }
}

async function check(from) {
  const text = box.value.trim();
  out.replaceChildren();
  if (!text) { failBox.hidden = emptyBox.hidden = true; say.textContent = "추천 글을 먼저 붙여 넣어 주세요."; store.set("ask", ""); return; }
  if (!(await load(() => check(from)))) return;
  const { ids, unknown } = findGames(text, data.games, data.others);
  store.set("ask", text.slice(0, 20000));
  const of = (need) => data.games.filter((g) => g.need === need && ids.includes(g.id)), bad = of("yes").length;
  say.textContent = (from || "") + (ids.length
    ? `살펴본 게임 ${ids.length}개를 찾았습니다. ${bad ? `${bad}개는 색을 모르면 막힙니다.` : "색을 모르면 막히는 게임은 없습니다."}`
    : unknown.length ? "글에 나온 게임은 아직 살펴보지 못했습니다."
    : "이 글에서 게임 이름을 찾지 못했습니다.");
  emptyBox.hidden = ids.length + unknown.length > 0;
  for (const { need, h } of data.groups) {
    const games = of(need);
    if (!games.length) continue;
    // 아래 게임 목록에 있는 줄을 그대로 베껴 쓴다.
    const list = el("ul", { className: "list" }, ...games.map((g) => {
      const li = $(`#games li[data-id="${g.id}"]`).cloneNode(true);
      li.removeAttribute("data-name");
      li.hidden = false;
      li.querySelector(".own").remove();
      return li;
    }));
    out.append(el("h3", { textContent: h }), list);
  }
  const stick = data.games.filter((g) => ids.includes(g.id) && g.need !== "no" && g.stick).map((g) => g.id);
  if (stick.length) out.append(el("a", { className: "btn", href: `stickers/?g=${stick}`, textContent: "이 게임들에 붙일 표시 만들기" }));
  const play = data.games.find((g) => ids.includes(g.id) && g.play);
  if (play) out.append(" ", el("a", { className: "btn line", href: `play/#${play.id}`, textContent: `${play.names[0]}, 아이 눈으로 한 판 해 보기` }));
  if (unknown.length) out.append(el("p", {}, `아직 살펴보지 못한 게임: ${unknown.join(", ")}. `, el("a", { href: "photo/", textContent: "사진을 찍어 직접 확인" }), "해 보세요."));
}

// 결과와 느림·실패 안내는 칸 아래에 나온다. 화면 밖이면 그 자리까지 내려 준다.
const show = () => { const a = $(".answer"); if (a.getBoundingClientRect().top > innerHeight * 0.7) a.scrollIntoView({ block: "start" }); };
const run = (job) => { job().then(show); setTimeout(show, 1300); };
$("[data-check]").addEventListener("click", () => run(check));
box.addEventListener("paste", () => setTimeout(() => run(check)));
async function pick() {
  if (!sample.value || !(await load(pick))) return;
  const [q, a] = sample.value.split("/").map(Number), { text, answers } = data.questions[q];
  box.value = `${answers[a].ai}, “${text}”\n${answers[a].games.map((id) => data.games.find((g) => g.id === id).names[0]).join(", ")}`;
  await check();
}
sample.addEventListener("change", () => run(pick));
$("[data-retry]").addEventListener("click", () => { $("[data-check]").focus({ preventScroll: true }); run(retry); });
box.value = store.get("ask") || "";
if (box.value) check("지난번에 확인한 글입니다. ");

// 지난번에 왔을 때와 측정 주가 다르면 새 자료가 나왔다고 알린다.
const moved = $("[data-moved]");
if (moved) {
  const seen = store.get("week"), back = $("[data-back]");
  if (seen && seen < moved.dataset.moved) {
    back.textContent = "지난번에 오신 뒤 새로 측정한 자료입니다.";
    back.hidden = false;
  }
  store.set("week", moved.dataset.moved);
}
