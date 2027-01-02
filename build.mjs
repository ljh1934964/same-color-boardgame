// data/ 와 src/ 를 읽어 docs/ 에 정적 페이지를 만든다.  node build.mjs
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { games, PALETTE } from "./data/games.mjs";
import { difference, hexToRgb, rgbToHex, simulate } from "./src/color.js";
import { MARKS, SHAPES } from "./src/shapes.js";
import { namesOf } from "./src/check.js";
import { CLOSE, HARD, verdict } from "./src/verdict.js";

const SITE = process.env.SITE_URL || "https://ljh1934964.github.io/same-color-boardgame/";
const REPO = "https://github.com/ljh1934964/same-color-boardgame";
const NAME = "그 색이 그 색", GR = "https://www.genrank.com/ko-kr";
const here = (p) => new URL(p, import.meta.url);
const week = JSON.parse(readFileSync(here("./data/week.json"), "utf8"));
const EYES = { deutan: "초록이 약한 눈", protan: "빨강이 약한 눈", deutan6: "초록이 조금 약한 눈", protan6: "빨강이 조금 약한 눈" };
const PHOTOS = {
  blokus: { alt: "블로커스 판에 빨강, 초록, 노랑, 파랑 조각이 놓인 모습", w: 960, h: 720, title: "Blokus in Kirkkonummi", by: "JIP", lic: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Blokus_in_Kirkkonummi.jpg" },
  rummikub: { alt: "나무 탁자에 놓인 루미큐브 숫자 타일", w: 960, h: 640, title: "Rummikub Tiles", by: "ryan harvey", lic: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Rummikub_Tiles.jpg" },
  halligalli: { alt: "할리갈리 종과 과일 카드", w: 960, h: 720, title: "Halli Galli", by: "joho345", lic: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Halli_Galli.jpg" },
  hanabi: { alt: "하나비 카드가 색별로 펼쳐진 모습", w: 960, h: 720, title: "Hanabi card game materials", by: "Mannivu", lic: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Hanabi_card_game_materials.jpg" },
  ttr: { alt: "티켓 투 라이드 유럽 판과 기차 말", w: 960, h: 720, title: "Ticket to Ride Europe starting", by: "JIP", lic: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Ticket_to_Ride_Europe_starting.jpg" },
};
const LICENSE = (l) => `https://creativecommons.org/licenses/${l.slice(3, 8).toLowerCase()}/${l.slice(-3)}`;
const GROUPS = [
  { need: "yes", id: "blocked", s: "막힘", h: "색을 모르면 막히는 게임", p: "표시를 붙이거나, 색각 배려판을 고르거나, 다른 게임을 꺼내세요.", v: "색을 모르면 막히는 게임입니다" },
  { need: "part", id: "part", s: "한 군데 도움", h: "한 군데만 도와주면 되는 게임", p: "색에 기대는 곳이 하나입니다. 거기만 챙기면 끝까지 같이 할 수 있습니다.", v: "한 군데만 도와주면 됩니다" },
  { need: "no", id: "fine", s: "그대로", h: "그대로 꺼내도 되는 게임", p: "모양이나 숫자로 갈려서 색을 몰라도 됩니다.", v: "그대로 꺼내도 됩니다" },
];
const groupOf = (g) => GROUPS.find((x) => x.need === g.need);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const day = (w) => { const [y, m, d] = w.split("-").map(Number); return `${y}년 ${m}월 ${d}일`; };
const colorsOf = (g) => g.colors.map((c, i) => { const [name, hex] = c.split("#"); return { name, shape: [g.shape].flat()[i] ?? g.shape, hex: hex ? `#${hex}` : PALETTE[name], measured: !!hex }; });
const rank = (g) => week.ranks[g.id];
const ranked = [...games].sort((a, b) => (rank(a)?.rank ?? 999) - (rank(b)?.rank ?? 999));
const has = (s) => (s.charCodeAt(s.length - 1) - 0xac00) % 28 > 0;
const wa = (s) => s + (has(s) ? "과" : "와"), eul = (s) => s + (has(s) ? "을" : "를"), un = (s) => s + (has(s) ? "은" : "는");
for (const g of games) {
  for (const c of colorsOf(g)) if (!c.hex || !MARKS[c.name]) throw new Error(`${g.id}: 모르는 색 ${c.name}`);
  if (![g.shape].flat().every((s) => SHAPES[s])) throw new Error(`${g.id}: 모르는 모양 ${g.shape}`);
}

const vars = (hex) => [`--a:${hex}`, ...Object.keys(EYES).map((e) => `--${e}:${rgbToHex(simulate(hexToRgb(hex), e).map(Math.round))}`)].join(";");
// 말 하나: 왼쪽 반은 내 눈, 오른쪽 반은 아이 눈. side 를 주면 한쪽 눈으로 전체를 그린다.
const piece = (_, c, side = "") => `<span class="pc ${side}" style="${vars(c.hex)}"><svg viewBox="0 0 48 48" role="img" aria-label="${c.name}">${
  side ? `<use href="#s-${c.shape}"/>` : `<g clip-path="url(#half-l)"><use class="me" href="#s-${c.shape}"/></g><g clip-path="url(#half-r)"><use class="kid" href="#s-${c.shape}"/></g><path d="M24 0v48" stroke="var(--bg)" stroke-width="2"/>`}</svg></span>`;
const blank = (g) => `<span class="pc blank"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#s-${g.shape}"/></svg></span>`;
const pairs = (g, eye) => {
  const c = colorsOf(g), out = [];
  c.forEach((a, i) => c.slice(i + 1).forEach((b) => out.push({ a, b, d: difference(hexToRgb(a.hex), hexToRgb(b.hex), eye) })));
  return out.sort((x, y) => x.d - y.d);
};
const mixed = (g, eye) => pairs(g, eye).filter((p) => verdict(p.d).level !== "ok");
// 표시를 먼저 붙일 색: 어느 눈으로든 섞여 보이는 짝에 든 색. 하나도 없으면 모든 색.
const mustMark = (g) => { const s = new Set(["deutan", "protan"].flatMap((e) => mixed(g, e).flatMap((p) => [p.a.name, p.b.name]))); return s.size ? [...s] : colorsOf(g).map((c) => c.name); };
const defs = (shapes) => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="half-l"><path d="M0 0h24v48H0z"/></clipPath><clipPath id="half-r"><path d="M24 0h24v48H24z"/></clipPath>${[...new Set(shapes.flat())].map((s) => `<symbol id="s-${s}" viewBox="0 0 48 48">${SHAPES[s]}</symbol>`).join("")}</defs></svg>`;

const eyePick = (id) => `<fieldset class="eye"><legend>아이 눈</legend>
<label><input type="radio" name="eye-${id}" data-eye-kind value="deutan" checked><span>초록이 약한 눈</span></label>
<label><input type="radio" name="eye-${id}" data-eye-kind value="protan"><span>빨강이 약한 눈</span></label>
<label class="mild"><input type="checkbox" data-eye-mild> 가벼운 정도로 보기</label></fieldset>`;
const photo = (key, base, first) => {
  const p = PHOTOS[key];
  return `<figure class="split" data-split><div class="frame"><img src="${base}img/${key}.jpg" width="${p.w}" height="${p.h}" alt="${p.alt}"${first ? ' fetchpriority="high"' : ' loading="lazy"'}><span class="tag l">내 눈</span><span class="tag r">아이 눈</span><b class="bar" aria-hidden="true"></b><input type="range" min="0" max="100" value="${first ? 38 : 50}" disabled aria-label="왼쪽 내 눈과 오른쪽 아이 눈의 경계 옮기기"></div>
<figcaption>사진 <a href="${p.url}">${p.title}</a>, ${p.by}, <a href="${LICENSE(p.lic)}">${p.lic}</a>. 오른쪽은 이 사이트가 색을 바꾼 것이며 같은 조건으로 쓸 수 있습니다.</figcaption></figure>`;
};
const grLink = (path, text) => `<a href="${GR}/${path}">${text}</a>`;
const source = `<p class="source">출처: ${grLink(`c/${week.category}`, "GenRank.com")} ${week.week} 측정 주. AI가 답에서 추천한 순서이며 게임의 품질이나 판매 순위가 아닙니다. <strong data-week="${week.week}" hidden></strong></p>`;

const NAV = [["#games", "게임 목록"], ["play/", "아이 눈 한 판"], ["photo/", "사진 확인"], ["stickers/", "표시 인쇄"], ["gift/", "선물"]];
const paths = [];
function page(path, { title, desc, og, main, script = "site.js", shapes = [], cls = "", ld }) {
  const depth = path.split("/").length - 1, base = "../".repeat(depth) || "./", url = SITE + path;
  paths.push(path);
  const html = `<!doctype html>
<html lang="ko" data-eye="deutan"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}og/${og}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#d9d9d6"><link rel="icon" href="${base}icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=IBM+Plex+Sans+KR:wght@400;600&display=swap">
<link rel="stylesheet" href="${base}style.css"><script>try{document.documentElement.dataset.eye=localStorage.getItem("eye")||"deutan"}catch{}</script><script type="module" src="${base}js/${script}"></script>${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}</head>
<body class="${cls}"><a class="skip" href="#main">본문으로 가기</a>${shapes.length ? defs(shapes) : ""}
<header class="top noprint"><a class="logo" href="${base}">${NAME}</a><nav>${NAV.map(([to, text]) => `<a href="${base}${to}"${to === path ? ' aria-current="page"' : ""}>${text}</a>`).join("")}</nav></header>
<main id="main">${main(base)}</main>
<footer class="noprint"><p>색을 구별하기 어려운 아이와 보드게임을 하는 부모를 위해 만들었습니다. 눈 상태를 진단하는 도구가 아닙니다. 진단은 안과에서 받으세요.</p><p><a href="${base}about/">계산 방법과 출처</a> <a href="${REPO}">소스 코드</a> 출처: <a href="https://www.genrank.com">GenRank.com</a></p></footer>
</body></html>
`;
  const f = here(`./docs/${path}index.html`);
  mkdirSync(here(`./docs/${path}`), { recursive: true });
  writeFileSync(f, html);
}

// docs/ 는 이 스크립트가 통째로 다시 만드는 폴더다. og 그림은 따로 만든 것을 옮긴다.
rmSync(here("./docs/"), { recursive: true, force: true });
mkdirSync(here("./docs/js/"), { recursive: true });
for (const f of ["color.js", "verdict.js", "photo.js", "site.js", "shapes.js", "stickers.js", "photo-page.js", "check.js", "home.js", "gift.js", "deal.js", "play.js"]) cpSync(here(`./src/${f}`), here(`./docs/js/${f}`));
cpSync(here("./src/style.css"), here("./docs/style.css"));
cpSync(here("./photos/"), here("./docs/img/"), { recursive: true });
if (existsSync(here("./og/"))) cpSync(here("./og/"), here("./docs/og/"), { recursive: true });
writeFileSync(here("./docs/.nojekyll"), "");
writeFileSync(here("./docs/icon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="#d7262b" d="M24 2a22 22 0 0 0 0 44z"/><path fill="${rgbToHex(simulate(hexToRgb("#d7262b"), "deutan").map(Math.round))}" d="M24 2a22 22 0 0 1 0 44z"/></svg>`);

const grGame = (g, text) => grLink(`e/${encodeURIComponent(rank(g).slug)}`, text);
const place = (g) => { const r = rank(g); return r ? `AI 추천 순서 ${grGame(g, `GenRank ${r.rank}번째`)}${r.prev ? (r.prev === r.rank ? ", 지난주와 같음" : `, 지난주 ${r.prev}번째`) : ""}` : ""; };
const row = (g, base, note = "", own = true) => `<li data-id="${g.id}" data-name="${esc(g.name)}"><a class="go" href="${base}g/${g.id}/"><span class="name">${esc(g.name)}</span><span class="pcs">${g.colors.length ? colorsOf(g).map((c) => piece(g, c)).join("") : blank(g)}</span><span class="cue">${esc(g.use)}</span></a>
${own ? `<label class="own"><input type="checkbox" data-own="${g.id}"> 우리 집에 있어요</label>` : ""}<p class="who">${note}${place(g)}</p></li>`;
const f = week.found;
// 추천 상위 40위 안에서 지난주보다 순서가 크게 바뀐 게임. 새 측정 주를 받을 때마다 달라진다.
const moved = ranked.filter((g) => rank(g)?.rank <= 40 && rank(g).prev && rank(g).prev !== rank(g).rank).sort((a, b) => Math.abs(rank(b).prev - rank(b).rank) - Math.abs(rank(a).prev - rank(a).rank)).slice(0, 5);
const bar = (base) => `<div class="ownbar noprint" data-bar hidden><p>우리 집 게임 <b data-count>0</b>개</p><p class="btns"><a class="btn" href="${base}stickers/">표시 만들기</a><a class="btn line" href="${base}gift/">선물 목록</a></p></div>`;
// AI 답 하나를 조각 하나로. 초록은 고른 눈에 빨강과 같아 보이는 것을 눈마다 따로 쓴다.
const RED = "#c8312b", GREEN = { deutan: "#009410", protan: "#00602c" };
for (const e in GREEN) if (difference(hexToRgb(RED), hexToRgb(GREEN[e]), e) > 2) throw new Error("그림의 두 색이 섞여 보이지 않습니다");
const dots = `<div class="dotbox"><style>.dots i{${vars(GREEN.deutan)}}[data-eye^=protan] .dots i{${vars(GREEN.protan)}}.dots i.b.b.b{${vars(RED)}}</style>
<fieldset class="eye"><legend>누구 눈으로 볼까요?</legend><label><input type="radio" name="dots" value="mine" checked><span>내 눈으로</span></label><label><input type="radio" name="dots" value="kid"><span>아이 눈으로</span></label></fieldset>
<div class="dots" role="img" aria-label="AI 답 ${f.answers}편을 조각으로 그린 그림. ${f.risky}개가 빨강, 나머지가 초록이고 하나에만 검은 테두리가 있습니다.">${[...f.marks].map((m) => `<i${m === "0" ? "" : ` class="${["", "b", "b s", "s"][m]}"`}></i>`).join("")}</div>
<p class="mine">조각 하나가 AI 답 한 편입니다. 빨간 조각 ${f.risky}개는 색을 모르면 막히는 게임을 권했습니다. 검은 테두리를 두른 ${f.access}개만 색각이상이 있어도 할 수 있는지 짚었습니다.</p>
<p class="kid">빨간 조각 ${f.risky}개를 다시 찾아보세요. 빨강과 초록이 <span class="full">한 색으로 보입니다. 일부러 그런 짝으로 칠했습니다.</span><span class="faint">비슷해지지만 조금은 구별됩니다. 색각이상이 가벼운 눈으로 골랐기 때문입니다.</span></p></div>`;

// 아이 눈으로 한 판: 모양이 같고 색으로만 갈리며, 어느 눈으로든 두 색이 섞여 보이는 게임
const playable = ranked.filter((g) => g.need !== "no" && typeof g.shape === "string" && g.colors.length > 1 && ["deutan", "protan"].some((e) => mixed(g, e).length));
// 첫 화면의 추천 글 확인이 쓰는 자료
writeFileSync(here("./docs/known.json"), JSON.stringify({ games: ranked.map((g) => ({ id: g.id, need: g.need, names: namesOf(g), stick: g.colors.length > 1, play: playable.includes(g) })), groups: GROUPS.map(({ need, h }) => ({ need, h })), others: week.others, questions: week.questions.map(({ text, answers }) => ({ text, answers })) }));
const playData = `<script type="application/json" id="play-games">${JSON.stringify(playable.map((g) => ({ id: g.id, name: g.name, colors: colorsOf(g).map(({ name, hex, shape }) => ({ name, hex, shape })) })))}</script>`;
const playBox = (tag) => `<div class="play" data-play><${tag} data-goal>아이 눈으로 같은 색 4개만 집어 보세요</${tag}><p data-hint>지금 보이는 색은 아이 눈에 보이는 색입니다.</p>
<div class="board" data-board></div><p class="told" data-told role="status"></p><div class="btns" data-next></div>${eyePick("play")}
<noscript><p>조각 집기는 자바스크립트가 켜져 있어야 합니다.</p></noscript></div>`;

// 휴대폰 첫 화면에서 무엇을 보는 곳인지 그림으로 먼저 알린다. 블로커스에서 가장 헷갈리는 두 색이다.
const peekGame = games.find((g) => g.id === "blokus"), peekPair = pairs(peekGame, "deutan")[0];
const peek = `<p class="peek">${[["내 눈", "me"], ["아이 눈", "kid"]].map(([t, side]) => `<span>${t} ${piece(peekGame, peekPair.a, side)}${piece(peekGame, peekPair.b, side)}</span>`).join("")}</p>`;

page("", {
  title: `${NAME}: 색각이상 아이와 할 보드게임 고르기`,
  desc: `색을 구별하기 어려운 아이 눈에 보드게임 말이 어떻게 보이는지 확인하고, 헷갈리는 색에 붙일 표시를 인쇄하세요. AI가 자주 추천하는 게임 ${games.length}개를 살폈습니다.`,
  og: "home", script: "home.js", shapes: games.map((g) => g.shape), cls: "home",
  ld: { "@context": "https://schema.org", "@type": "WebSite", name: NAME, url: SITE, inLanguage: "ko" },
  main: (base) => `<section id="check" class="hero check games"><div class="say"><h1>이 보드게임, 우리 아이 눈에도 보일까요?</h1>
${peek}
<p class="lead">색을 구별하기 어려운 아이와 할 게임을 고르는 부모를 위한 곳입니다. AI가 추천한 글을 붙여 넣어 보세요. 색을 몰라서 막힐 게임을 짚어 드립니다.</p>
<textarea data-ask rows="4" aria-label="AI가 추천한 글" placeholder="예: 6살 아이와 하기 좋은 게임은 루미큐브, 할리갈리, 블로커스입니다."></textarea>
<div class="btns"><button class="btn" type="button" data-check>확인하기</button><label class="sample">받은 글이 없다면 <select data-sample><option value="">이번 주 AI 답 골라 보기</option>${week.questions.map((q, i) => `<optgroup label="${esc(q.text)}">${q.answers.map((a, j) => (a.games.length ? `<option value="${i}/${j}">${esc(a.ai)}의 답</option>` : "")).join("")}</optgroup>`).join("")}</select></label></div>
<p class="note">글은 이 기기 밖으로 나가지 않습니다. 살 게임을 이미 정했다면 <a href="#games">이름으로 찾기</a></p></div>
<div class="answer"><p class="big" data-slow role="status" hidden>게임 자료를 불러오는 중입니다. 조금 걸리고 있습니다.</p>
<div data-fail role="alert" hidden><p class="big">게임 자료를 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요. 아래 게임 목록은 그대로 볼 수 있습니다.</p><p class="btns"><button class="btn" type="button" data-retry>다시 시도</button></p></div>
<p class="big" data-say role="status"></p><div data-result></div>
<div data-empty hidden><p>이름이 나오는 부분까지 다시 붙여 넣거나, 이렇게 찾아보세요.</p><p class="btns"><a class="btn" href="#games">게임 이름으로 찾기</a><a class="btn line" href="${base}photo/">사진 찍어 확인하기</a></p></div>
<noscript><p>글 확인은 자바스크립트가 켜져 있어야 합니다. 아래 목록에서 게임을 찾아보세요.</p></noscript></div>
${playBox("h2")}</section>${playData}
<section id="games" class="games"><h2>어떤 게임을 꺼내려고 하세요?</h2>
<p>말마다 왼쪽 반은 내 눈, 오른쪽 반은 아이 눈으로 칠했습니다. 두 말의 오른쪽 반이 비슷하면 아이가 헷갈리는 색입니다. 게임은 ${grLink(`c/${week.category}`, `GenRank ${week.week} 측정 주`)}에 AI가 많이 추천한 순서로 놓았습니다.</p>
<label class="find">게임 이름 <input type="search" data-find placeholder="루미큐브" autocomplete="off"></label>
<p class="btns jump" data-jump>${GROUPS.map((gr) => `<a class="btn line" href="#${gr.id}">${gr.s} ${ranked.filter((g) => g.need === gr.need).length}개</a>`).join("")}</p>
<p data-none hidden>아직 살펴보지 못한 게임입니다. <a href="${base}photo/">게임 사진을 찍어 직접 확인</a>해 보세요.</p>
${GROUPS.map((gr) => { const l = ranked.filter((g) => g.need === gr.need); return `<section data-group id="${gr.id}"><h3>${gr.h} <span>${l.length}개</span></h3><p>${gr.p}</p><ul class="list short">${l.map((g) => row(g, base)).join("")}</ul><button class="btn line more" type="button" data-all>나머지 ${l.length - 4}개 더 보기</button></section>`; }).join("")}
<noscript><style>.short>li{display:grid!important}.more{display:none}</style></noscript></section>
${moved.length ? `<section class="moved" data-moved="${week.week}"><h2>이번 주에 순서가 크게 바뀐 추천</h2>
<p class="big" data-back role="status" hidden></p>
<p>AI가 추천하는 순서는 매주 바뀝니다. 추천 상위 40개 안에서 크게 움직인 게임입니다. 사기 전에 아이가 할 수 있는지 먼저 보세요.</p>
<ul class="asked">${moved.map((g) => `<li><a href="${base}g/${g.id}/">${esc(g.name)}</a><span>${rank(g).prev}번째에서 ${grGame(g, `${rank(g).rank}번째`)}로</span><span>${groupOf(g).v}</span></li>`).join("")}</ul>
<p class="source">출처: ${grLink(`c/${week.category}`, "GenRank.com")} ${week.week} 측정 주와 그 앞 주를 견줬습니다.</p></section>` : ""}
<section class="found"><h2>AI는 색을 익히기 좋다고 ${f.learn}번 권했고, 색을 구별하기 어려워도 되는지는 ${f.access}번 짚었습니다</h2>
<p class="big">보드게임을 추천해 달라는 질문에 AI가 쓴 답 ${f.answers}편을 읽었습니다. ${f.learn}편이 색을 익히거나 구별하는 힘을 기르기 좋다고 권했고, ${f.risky}편이 색을 모르면 막히는 게임을 권했고, 색각이상이 있어도 할 수 있는지 짚은 답은 ${f.access}편이었습니다.</p>
${dots}
<p>${f.from}부터 ${f.to}까지 네 번 측정한 답을 셌습니다. <a href="${base}about/#count">어떻게 셌는지 보기</a></p>
<h3>AI가 권한, 색을 모르면 막히는 게임</h3><p>답 ${f.answers}편 가운데 몇 편이 권했는지 적었습니다.</p><ul class="asked tally">${f.games.map(({ id, answers }) => { const g = games.find((x) => x.id === id); return `<li><a href="${base}g/${id}/">${esc(g.name)}</a><span>${answers}편</span>${rank(g) ? `<span>${grGame(g, "GenRank에서 보기")}</span>` : ""}</li>`; }).join("")}</ul>
<h3>질문별로 AI가 권한 게임 보기</h3><ul class="asked">${week.questions.map((q) => `<li><a href="${base}q/${q.slug}/">${esc(q.text)}</a><span>${grLink(`q/${q.slug}`, "GenRank에서 답 읽기")}</span></li>`).join("")}</ul>${source}</section>
<section class="duo pic"><div>${photo("blokus", base, true)}</div><div><h2>사진으로도 견줘 보세요</h2><p>가름막을 밀면 왼쪽은 내 눈, 오른쪽은 아이 눈입니다. 블로커스 판에서 빨간 조각을 찾아보세요.</p><p class="btns"><a class="btn line" href="${base}photo/">우리 집 게임 사진으로 확인</a></p></div></section>
<section class="askai" data-note><h2>AI에게 처음부터 이렇게 물어보세요</h2><blockquote data-text>우리 아이는 색을 구별하기 어려워. 색을 몰라도 모양이나 숫자로 할 수 있는 보드게임을 추천해 줘. 색이 꼭 필요한 게임은 빼고, 게임마다 색 말고 무엇으로 구별하는지도 적어 줘.</blockquote><button class="btn line" type="button" data-copy>글 복사하기</button><p role="status"></p>
<p class="source">이번 주 AI 답은 ${grLink(`c/${week.category}`, "GenRank")} ${week.week} 측정 주에서 가져왔고, 이 사이트가 살펴본 게임만 옮겼습니다.</p></section>
${bar(base)}`,
});

for (const g of ranked) {
  const cs = colorsOf(g), r = rank(g), gr = groupOf(g), qs = week.questions.map((q) => ({ q, ais: q.answers.filter((a) => a.games.includes(g.id)).map((a) => a.ai) })).filter((x) => x.ais.length);
  const measured = cs.some((c) => c.measured), all = cs.every((c) => c.measured);
  const worst = mixed(g, "deutan")[0] || mixed(g, "protan")[0];
  const block = (eye) => {
    const m = mixed(g, eye);
    return `<div class="for ${eye}">${m.length ? `<p class="how">위 두 개는 내 눈, 아래 두 개는 아이 눈입니다.</p><ul class="pairs">${m.map((p) => `<li><span class="mine">${piece(g, p.a, "me")}${piece(g, p.b, "me")}</span><span class="kids">${piece(g, p.a, "kid")}${piece(g, p.b, "kid")}</span><p><b>${wa(p.a.name)} ${p.b.name}</b> ${verdict(p.d).text}</p></li>`).join("")}</ul>` : `<p class="clear">${EYES[eye]}으로 계산하면 이 게임의 색은 서로 구별됩니다.${g.need === "yes" ? " 다만 색이 꼭 필요한 게임이라, 조명이 어둡거나 표시가 작으면 달라질 수 있습니다." : ""}</p>`}</div>`;
  };
  const swap = ranked.filter((x) => x.need === "no" && x.id !== g.id).slice(0, 3);
  const mixText = worst ? `${wa(worst.a.name)} ${worst.b.name} 색을 헷갈릴 수 있습니다. ` : "";
  page(`g/${g.id}/`, {
    title: `${g.name}, 색을 구별하기 어려운 아이도 할 수 있을까? | ${NAME}`,
    desc: `${g.name}: ${gr.v}. ${g.need === "no" ? g.use + " " : mixText}${g.act}`.slice(0, 155), og: `g-${g.id}`, shapes: [g.shape, ...swap.map((x) => x.shape)], cls: "game",
    main: (base) => `<section class="ghead"><div><h1>${esc(g.name)}</h1><p class="ver">${gr.v}</p><p class="use">${esc(g.use)}</p></div>
<div class="bigpcs">${cs.length ? cs.map((c) => `<figure>${piece(g, c)}<figcaption>${c.name}</figcaption></figure>`).join("") : blank(g)}</div></section>
<section class="act"><h2>이렇게 해 보세요</h2><p class="big">${esc(g.act)}</p><p class="btns">${g.need !== "no" && cs.length ? `<a class="btn" href="${base}stickers/?g=${g.id}">붙일 표시 만들기</a>` : ""}${playable.includes(g) ? `<a class="btn line" href="${base}play/#${g.id}">아이 눈으로 한 판</a>` : ""}<a class="btn line" href="${base}photo/">우리 집 게임 사진으로 확인</a></p></section>
<section class="mix"><h2>섞여 보이는 색</h2>${cs.length > 1 ? `${eyePick("g")}<div class="${g.photo ? "duo" : ""}">${g.photo ? photo(g.photo, base) : ""}<div>${Object.keys(EYES).map(block).join("")}
<p class="note">${g.lit ? "위 사진에서 잰 색을 흰 탁자에 맞춰 밝힌 뒤 계산했습니다. 우리 집 조명에서는 다를 수 있습니다." : all ? "위 사진에서 잰 색으로 계산했습니다. 조명과 인쇄에 따라 우리 집 게임과 다를 수 있습니다." : measured ? "사진에서 보이는 색은 재서 쓰고, 나머지는 색 이름에 맞춘 대표색을 썼습니다." : "실물을 잰 색이 아니라 색 이름에 맞춘 대표색으로 계산했습니다. 정확히 알려면 우리 집 게임을 사진으로 찍어 확인하세요."}</p></div></div>` : `<p>${g.need === "no" ? "승부에 색이 쓰이지 않아 견줄 색이 없습니다." : "말의 색 이름을 자료에서 확인하지 못했습니다. 우리 집 게임을 사진으로 찍어 확인해 보세요."}</p>`}</section>
<section class="cue2"><h2>색 말고 무엇으로 구별하나요?</h2><p>${esc(g.cue)}</p><p class="note">${g.guess ? "규칙과 구성품 설명을 읽고 이 사이트가 판단했습니다. 실물로 시험한 결과는 아닙니다." : "접근성 리뷰나 규칙 자료가 직접 뒷받침하는 내용입니다."} 판마다 구성이 다를 수 있으니 상자를 열어 확인하세요. 참고한 자료: ${g.src.map(([t, u]) => `<a href="${u}">${t}</a>`).join(", ")}</p></section>
<section class="letter" data-note><h2>같이 놀 어른에게 보낼 글</h2><blockquote data-text>우리 아이는 색을 구별하기 어려워요. “${esc(g.name)}” 할 때 ${worst && g.need !== "no" ? `${wa(worst.a.name)} ${worst.b.name} 색이 비슷해 보일 수 있어요. ` : "색 이름보다 모양이나 숫자로 말해 주시면 편해해요. "}${esc(g.act)}</blockquote><button class="btn line" data-copy>글 복사하기</button><p role="status"></p></section>
${g.need !== "no" ? `<section class="swap"><h2>대신 꺼내기 좋은 게임</h2><p>색을 몰라도 되는 게임입니다.</p><ul class="list">${swap.map((x) => row(x, base)).join("")}</ul></section>` : ""}
<section class="ai"><h2>AI는 언제 이 게임을 권하나요?</h2>${r ? `<p>${week.week} 측정 주에 보드게임과 퍼즐 ${week.total}개 가운데 <a href="${GR}/e/${encodeURIComponent(r.slug)}">${r.rank}번째로 많이 추천</a>됐습니다.</p>` : `<p>${week.week} 측정 주에는 추천 상위 100개에 들지 않았습니다.</p>`}
${qs.length ? `<ul class="asked">${qs.map(({ q, ais }) => `<li><a href="${base}q/${q.slug}/">${esc(q.text)}</a><span>${ais.join(", ")}</span><span>${grLink(`q/${q.slug}`, "GenRank에서 답 읽기")}</span></li>`).join("")}</ul>` : ""}${source}</section>`,
  });
}

for (const q of week.questions) {
  const who = (g) => q.answers.filter((a) => a.games.includes(g.id)).map((a) => a.ai);
  const l = ranked.filter((g) => who(g).length).sort((a, b) => who(b).length - who(a).length), bad = l.filter((g) => g.need === "yes");
  page(`q/${q.slug}/`, {
    title: `${q.text} 색각이상 아이라면 | ${NAME}`,
    desc: `AI가 “${q.text}”에 권한 보드게임 가운데 색을 구별하기 어려운 아이도 그대로 할 수 있는 게임과 표시가 필요한 게임을 나눴습니다. ${week.week} 측정.`,
    og: `q-${q.slug}`, shapes: l.map((g) => g.shape), cls: "question",
    main: (base) => `<section class="qhead"><h1>${esc(q.text)}</h1><p class="big">AI ${q.answers.length}곳의 답에서 색을 확인한 게임 ${l.length}개를 찾았습니다. ${bad.length ? `이 가운데 ${bad.map((g) => g.name).join(", ")}${has(bad.at(-1).name) ? "은" : "는"} 색을 모르면 막힙니다.` : "색을 모르면 막히는 게임은 없습니다."}</p>${eyePick("q")}</section>
${GROUPS.map((gr) => { const m = l.filter((g) => g.need === gr.need); return m.length ? `<section class="games"><h2>${gr.h}</h2><p>${gr.p}</p><ul class="list">${m.map((g) => row(g, base, `${who(g).join(", ")}의 답에 나왔습니다. `)).join("")}</ul></section>` : ""; }).join("")}
<section class="more"><p><a href="${GR}/q/${q.slug}">AI가 쓴 답 전체를 GenRank에서 읽기</a></p><h2>다른 질문</h2><ul class="qs">${week.questions.filter((x) => x !== q).map((x) => `<li><a href="${base}q/${x.slug}/">${esc(x.text)}</a></li>`).join("")}</ul>${source}</section>
${bar(base)}`,
  });
}

page("photo/", {
  title: `우리 집 보드게임, 아이 눈에 어떻게 보일까? | ${NAME}`,
  desc: "보드게임 사진을 올리고 헷갈릴 것 같은 말을 누르면 색을 구별하기 어려운 눈에 섞여 보이는지 알려 드립니다. 사진은 기기 밖으로 나가지 않습니다.",
  og: "photo", script: "photo-page.js", cls: "photo",
  main: (base) => `<section><h1>우리 집 게임을 찍어 확인하세요</h1><p class="lead">사진을 고른 뒤 헷갈릴 것 같은 말을 두 개 이상 누르세요. 사진은 이 기기 안에서만 쓰고 어디로도 보내지 않습니다.</p>
<div data-photo class="tool"><label class="btn drop">사진 고르기<input type="file" accept="image/*"></label>
<fieldset class="eye"><legend>보이는 방식</legend><label><input type="radio" name="eye" value="none"><span>내 눈</span></label><label><input type="radio" name="eye" value="deutan" checked><span>초록이 약한 눈</span></label><label><input type="radio" name="eye" value="protan"><span>빨강이 약한 눈</span></label></fieldset>
<p data-msg role="status">밝은 곳에서 그림자 없이 찍은 사진이 가장 정확합니다.</p><canvas width="960" height="10" aria-label="고른 사진. 말을 누르면 색을 잽니다."></canvas><ul data-pairs class="found-pairs"></ul><button class="btn line" data-clear type="button">고른 곳 지우기</button></div>
<noscript><p>사진 확인은 자바스크립트가 켜져 있어야 합니다.</p></noscript></section>
<section><h2>섞여 보이는 색을 찾았다면</h2><p><a href="${base}stickers/">말에 붙일 표시를 만들어</a> 붙이세요. 화면 색은 실제 색과 조금 다를 수 있으니, 아이에게 두 말을 나란히 놓고 같은 색인지 물어보는 것이 가장 정확합니다.</p></section>`,
});

const able = ranked.filter((g) => g.colors.length > 1);
page("stickers/", {
  title: `보드게임 말에 붙일 표시 인쇄하기 | ${NAME}`,
  desc: "루미큐브, 블로커스, 우노처럼 색으로 하는 보드게임에 붙일 모양 표시나 글자를 A4 한 장으로 인쇄하세요. 게임과 크기를 고르면 바로 만들어집니다.",
  og: "stickers", script: "stickers.js", cls: "stickers",
  main: (base) => `<section class="noprint"><h1>말에 붙일 표시 만들기</h1><p class="lead">게임을 고르면 색마다 다른 표시가 나옵니다. A4 라벨지에 뽑아 오려 붙이세요. 흑백으로 뽑아도 됩니다.</p>
<form class="opts" onsubmit="return false"><fieldset class="which"><legend>게임</legend>${able.map((g) => `<label><input type="checkbox" data-pick value="${g.id}"><span>${esc(g.name)}</span></label>`).join("")}</fieldset>
<fieldset><legend>표시</legend><label><input type="radio" name="kind" value="shape" checked><span>모양</span></label><label><input type="radio" name="kind" value="letter"><span>글자</span></label></fieldset>
<label class="sz">크기 <select data-size><option value="6">6mm, 작은 타일</option><option value="8" selected>8mm, 보통</option><option value="11">11mm, 카드</option><option value="16">16mm, 그릇이나 큰 말</option></select></label>
<button class="btn" data-print type="button" disabled>인쇄하기</button></form>
<p data-empty>게임을 하나 이상 고르면 아래에 인쇄할 종이가 나옵니다.</p></section>
<section class="sheet" data-sheet aria-label="인쇄할 표시"></section>
<section class="noprint tips"><h2>붙이기 전에</h2><ul><li>섞여 보이는 색만 먼저 골라 두었습니다. 다른 색에도 붙이려면 색 이름 옆 칸을 누르세요.</li><li>카드와 타일은 앞면에 붙이세요. 뒷면에 붙이면 상대가 내 패를 알게 됩니다.</li><li>개수는 흔한 판을 기준으로 넣었습니다. 우리 집 상자와 다르면 숫자를 고치세요.</li><li>인쇄 창에서 배율을 100%로 두어야 크기가 맞습니다.</li><li>작은 표시는 떨어질 수 있습니다. 무엇이든 입에 넣는 어린 동생이 있으면 붙이지 마세요.</li></ul>
<h2>표시와 색</h2><ul class="legend">${Object.entries(MARKS).map(([c, [n, s]]) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${s}</svg>${c} ${n}</li>`).join("")}</ul></section>
<script type="application/json" id="games">${JSON.stringify(Object.fromEntries(able.map((g) => [g.id, { name: g.name, colors: colorsOf(g).map((c) => c.name), n: g.n || 12, on: mustMark(g) }])))}</script>`,
});

const GIFT = { no: ["선물하기 좋은 게임", "모양이나 숫자로 갈려서 색을 몰라도 됩니다."], part: ["한 군데만 도와주면 되는 게임", "색에 기대는 곳이 하나입니다. 게임을 누르면 어떻게 돕는지 나옵니다."], yes: ["사기 전에 부모에게 물어볼 게임", "색을 모르면 막힙니다. 색각 배려판인지, 표시를 붙여 쓸 수 있는지 먼저 물어보세요."] };
page("play/", {
  title: `아이 눈으로 한 판: 색각이상 체험 | ${NAME}`,
  desc: "색을 구별하기 어려운 아이 눈에 보이는 색만으로 보드게임 조각을 집어 보세요. 표시를 붙이고 다시 집으면 무엇이 달라지는지 바로 압니다.",
  og: "play", script: "play.js", shapes: playable.map((g) => g.shape), cls: "playing",
  main: (base) => `<section><h1>아이 눈으로 한 판</h1><p class="lead">아이 눈에 보이는 색만으로 조각을 집어 보세요. 끝나면 진짜 색을 보여 드리고, 표시를 붙여 한 번 더 합니다. 같이 놀 가족에게 보내기 좋습니다.</p></section>
<section>${playBox("h2")}</section>${playData}
<section class="choose"><h2>다른 게임으로 해 보기</h2><p>AI가 많이 추천한 순서입니다. 첫 화면의 한 판은 일요일마다 다음 게임으로 바뀝니다.</p><div class="btns">${playable.map((g) => `<button class="btn line" type="button" data-choose="${g.id}" aria-pressed="false">${esc(g.name)}</button>`).join("")}</div>
<p class="note">색은 <a href="${base}about/">계산으로 흉내 낸 것</a>이고, 조각 모양은 직접 그린 그림입니다. 실제 게임에는 무늬나 글자가 더 있을 수 있습니다.</p>${source}</section>`,
});

page("gift/", {
  title: `색각이상 아이에게 보드게임 선물하기 | ${NAME}`,
  desc: "색을 구별하기 어려운 조카나 친구 아이에게 보드게임을 선물하려는 분을 위한 목록입니다. 색을 몰라도 할 수 있는 게임과 사기 전에 물어볼 게임을 나눴습니다.",
  og: "gift", script: "gift.js", shapes: games.map((g) => g.shape), cls: "gift",
  main: (base) => `<section><h1>색을 구별하기 어려운 아이에게 줄 보드게임</h1><p class="lead">선물을 고르는 친척과 친구를 위한 목록입니다. 색을 몰라도 할 수 있는 게임부터 고르세요. 나이와 인원은 상자에서 확인하세요.</p>
<p class="big" data-have hidden></p><p class="btns"><button class="btn" type="button" data-share>이 목록 보내기</button></p><p data-shared role="status"></p><p class="note">첫 화면에서 「우리 집에 있어요」를 누른 게임은 목록에서 빠집니다. 보내는 주소에는 집에 있는 게임 이름만 들어갑니다.</p></section>
${["no", "part", "yes"].map((n) => `<section class="games" data-group><h2>${GIFT[n][0]}</h2><p>${GIFT[n][1]}</p><ul class="list">${ranked.filter((g) => g.need === n).map((g) => row(g, base, "", false)).join("")}</ul></section>`).join("")}<section>${source}</section>`,
});

page("about/", {
  title: `계산 방법과 출처 | ${NAME}`,
  desc: "색각이상 눈을 흉내 낸 계산식, 섞여 보인다고 판단한 기준, AI 답변을 센 방법, 사진과 게임 정보의 출처를 적었습니다.",
  og: "about", cls: "about",
  main: (base) => `<article><h1>계산 방법과 출처</h1>
<h2>왜 만들었나요?</h2><p>질병관리청은 우리나라 사람 가운데 <a href="https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=1469">남자 5.9%, 여자 0.4%</a>가 색각이상이라고 안내합니다. 이 수치는 <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3053695/">1989년 발표된 조사</a>에서 나왔습니다. 학교 건강검진의 법정 항목에서는 <a href="https://www.law.go.kr/법령/학교건강검사규칙/(20190917,00188,20190917)">초등학교 4학년과 중학교 1학년 때 하던 색각이상 검사</a>가 2020년부터 빠졌습니다. <a href="https://www.law.go.kr/법령/학교건강검사규칙/(20250310,00354,20250310)">지금 규칙</a>의 눈 항목은 시력과 안질환입니다. 아이가 색을 헷갈린다는 사실을 놀이 중에 처음 아는 집도 있을 것입니다.</p>
<h2 id="eye">아이 눈은 어떻게 흉내 냈나요?</h2><p>Machado, Oliveira, Fernandes가 2009년에 발표한 <a href="https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html">색각이상 변환 행렬</a>을 씁니다. 기본은 한 종류의 원뿔세포가 아예 일하지 않는 가장 심한 경우이고, 「가벼운 정도로 보기」는 0.6 단계입니다. 실제 아이가 보는 색은 사람마다 다르고 이 화면과 똑같지 않습니다. 파랑 쪽이 약한 드문 경우는 이 계산식이 잘 맞지 않아 넣지 않았습니다.</p>
<h2>섞여 보인다는 기준은요?</h2><p>변환한 두 색의 차이를 CIEDE2000으로 재서 ${HARD}보다 작으면 “거의 같은 색으로 보입니다”, ${CLOSE}보다 작으면 “헷갈릴 수 있습니다”라고 적습니다. 공인된 기준이 없어 이 사이트가 정한 값입니다. 사진에서 잰 색이라고 적지 않은 게임은 색 이름에 맞춘 대표색을 썼습니다.</p>
<h2 id="count">AI 답변은 어떻게 셌나요?</h2><p>GenRank가 「${grLink(`c/${week.category}`, "보드게임 및 퍼즐")}」 분야에서 물은 질문 ${week.questions.length}개에 AI가 쓴 답을 ${f.from}부터 ${f.to}까지 측정한 네 주치 ${f.answers}편 모았습니다. ${f.color}편에 “색”이라는 글자가 있었습니다. 이 사이트가 “색을 모르면 막히는 게임”으로 나눈 ${games.filter((g) => g.need === "yes").length}개 가운데 하나라도 권한 답이 ${f.risky}편입니다. 색각, 색약, 색을 구별하기 어렵다는 말이 있는 답은 ${f.access}편이었고, 색 구별을 익히기 좋다고만 적은 답은 여기에 넣지 않고 따로 셌습니다. 색 익히기나 색 구별을 장점으로 든 답은 ${f.learn}편이고, AI가 되묻는 문장에만 나온 것은 뺐습니다. ${f.learn}편은 하나씩 읽어 확인했습니다. 같은 질문을 주마다 다시 물은 답도 각각 한 편으로 셌습니다.</p>
<h2>추천 글에서 게임은 어떻게 찾나요?</h2><p>글에 나온 게임 이름을 한글과 영어 표기로 견줍니다. 「할리갈리 주니어」처럼 다른 판은 색 구성이 다를 수 있어 살펴보지 못한 게임으로 적습니다. 이름이 잘못 적혀 있거나 흔하지 않은 표기면 놓칠 수 있으니, 결과에 없는 게임은 목록에서 직접 찾아보세요.</p>
<h2>아직 살펴보지 못한 게임</h2><p>${week.week} 측정 주의 추천 상위 40개 가운데 색 구성을 확인하지 못했거나 같은 게임의 다른 판이라 뺀 항목입니다. ${week.unchecked.map((u) => `<a href="${GR}/e/${encodeURIComponent(u.slug)}">${esc(u.name)}</a>`).join(", ")}</p>
<h2>사진</h2><ul>${Object.values(PHOTOS).map((p) => `<li><a href="${p.url}">${p.title}</a>, ${p.by}, <a href="${LICENSE(p.lic)}">${p.lic}</a></li>`).join("")}</ul><p>위키미디어 공용에서 960픽셀 크기로 받아 색 공간만 sRGB로 바꿨습니다. 아이 눈 사진은 원본과 같은 조건으로 쓸 수 있습니다.</p>
<h2>만든 방법</h2><p>기획, 코드, 문장을 Claude Code(Claude Opus 5.6)로 만들었습니다. 게임 정보는 각 게임 페이지에 적은 자료에서 확인했습니다. 말 그림과 표시는 직접 그렸습니다. 글꼴은 Black Han Sans와 IBM Plex Sans KR이며 둘 다 SIL OFL 글꼴입니다. 게임 이름은 각 회사의 상표이고 이 사이트는 그 회사들과 관계가 없습니다.</p>${source}</article>`,
});

// 공유용 그림의 바탕 화면. tools/og.py 가 찍어 og/*.png 로 남긴다.
mkdirSync(here("./cache/og/"), { recursive: true });
const ogPage = (name, h, sub, g, pieces = colorsOf(g).map((c) => piece(g, c))) => writeFileSync(here(`./cache/og/${name}.html`), `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=IBM+Plex+Sans+KR:wght@400;600&display=swap"><link rel="stylesheet" href="../../src/style.css"><style>body{width:1200px;height:630px;overflow:hidden;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between;}h1{font-size:${h.length > 14 ? 74 : 112}px}p{font-size:34px;line-height:1.45;font-weight:600;max-width:none;margin-top:22px}.pcs{gap:20px}.pcs .pc{width:150px;height:150px}.logo{font-size:36px}</style><body>${g ? defs([g.shape]) : ""}<div><h1>${esc(h)}</h1><p>${esc(sub)}</p></div>${pieces.length ? `<div class="pcs">${pieces.join("")}</div>` : ""}<div class="logo">${NAME}</div>`);
const blokus = games.find((g) => g.id === "blokus");
ogPage("home", "아이 눈으로 빨간 조각을 찾아보세요", "색을 구별하기 어려운 아이와 할 보드게임 고르기", blokus);
const uno = games.find((g) => g.id === "uno"), kidUno = colorsOf(uno).map((c) => piece(uno, { ...c, hex: rgbToHex(simulate(hexToRgb(c.hex), "deutan").map(Math.round)) }, "me"));
ogPage("play", "빨간 카드를 찾을 수 있나요?", "색을 구별하기 어려운 아이 눈으로 하는 보드게임 한 판", uno, [2, 0, 3, 1, 0, 2].map((i) => kidUno[i]));
ogPage("photo", "우리 집 게임을 찍어 확인하세요", "사진에서 말을 누르면 섞여 보이는 색을 알려 드립니다", blokus);
ogPage("gift", "이 아이에게 줄 보드게임", "색을 구별하기 어려운 아이에게 선물하기 좋은 게임", games.find((g) => g.id === "halli-galli"));
ogPage("stickers", "말에 붙일 표시 만들기", "색마다 다른 모양을 A4에 인쇄", blokus);
ogPage("about", "계산 방법과 출처", "아이 눈을 흉내 낸 방법과 게임 정보의 출처", blokus);
for (const g of games) ogPage(`g-${g.id}`, g.name, groupOf(g).v, g);
for (const q of week.questions) ogPage(`q-${q.slug}`, q.text, "색을 구별하기 어려운 아이라면 어떤 게임을 고를까요?", blokus);

writeFileSync(here("./docs/sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${SITE}${p}</loc><lastmod>${week.week}</lastmod></url>`).join("")}</urlset>\n`);
writeFileSync(here("./docs/robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
console.log(`${paths.length}쪽, ${week.week} 측정 주`);
