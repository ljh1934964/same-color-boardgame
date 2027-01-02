// 눈 종류 고르기, 사진 가름막, 우리 집 게임, 안내문 복사
import { simulatePixels } from "./photo.js";

const root = document.documentElement;
export const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* 저장이 막힌 브라우저에서는 이번 화면에서만 쓴다 */ } },
};

// 눈 종류: deutan, protan 뒤에 6이 붙으면 가벼운 정도
const eyeInputs = document.querySelectorAll("[data-eye-kind]"), mild = document.querySelectorAll("[data-eye-mild]");
export function setEye(kind, soft) {
  root.dataset.eye = kind + (soft ? "6" : "");
  store.set("eye", root.dataset.eye);
  eyeInputs.forEach((i) => { i.checked = i.value === kind; });
  mild.forEach((i) => { i.checked = soft; });
  document.dispatchEvent(new CustomEvent("eye"));
}
const now = () => [root.dataset.eye.replace("6", ""), root.dataset.eye.endsWith("6")];
eyeInputs.forEach((i) => i.addEventListener("change", () => setEye(i.value, now()[1])));
mild.forEach((i) => i.addEventListener("change", () => setEye(now()[0], i.checked)));
setEye(...now());

// 사진 가름막: 왼쪽은 원래 사진, 오른쪽은 아이 눈
for (const box of document.querySelectorAll("[data-split]")) {
  const img = box.querySelector("img"), range = box.querySelector("input"), canvas = document.createElement("canvas");
  const place = () => box.style.setProperty("--cut", `${range.value}%`);
  const paint = () => {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height);
    ctx.putImageData(new ImageData(simulatePixels(d.data, root.dataset.eye), d.width, d.height), 0, 0);
  };
  const ready = () => {
    canvas.setAttribute("aria-hidden", "true");
    img.after(canvas);
    paint();
    place();
    box.classList.add("on");
    range.disabled = false;
    range.addEventListener("input", place);
    document.addEventListener("eye", paint);
  };
  if (img.complete && img.naturalWidth) ready();
  else img.addEventListener("load", ready, { once: true });
  img.addEventListener("error", () => box.classList.add("failed"));
  if (img.complete && !img.naturalWidth) box.classList.add("failed");
}

// 새 측정 주를 받지 못한 채 3주가 지나면 자료가 오래됐다고 알린다.
for (const t of document.querySelectorAll("[data-week]")) {
  const weeks = Math.floor((Date.now() - Date.parse(t.dataset.week)) / 6048e5);
  if (weeks >= 3) { t.hidden = false; t.textContent = `${weeks}주 전에 측정한 자료라 지금 순위와 다를 수 있습니다.`; }
}

// 우리 집에 있는 게임
export const home = {
  list: () => (store.get("home") || "").split(",").filter(Boolean),
  save: (l) => store.set("home", [...new Set(l)].join(",")),
};
const boxes = document.querySelectorAll("[data-own]"), bar = document.querySelector("[data-bar]");
function showBar() {
  if (!bar) return;
  const n = home.list().length;
  bar.hidden = !n;
  bar.querySelector("[data-count]").textContent = n;
}
boxes.forEach((b) => {
  b.checked = home.list().includes(b.dataset.own);
  b.addEventListener("change", () => {
    home.save(b.checked ? [...home.list(), b.dataset.own] : home.list().filter((x) => x !== b.dataset.own));
    showBar();
  });
});
showBar();

// 게임 이름으로 찾기
const find = document.querySelector("[data-find]");
if (find) {
  const rows = [...document.querySelectorAll("[data-name]")], none = document.querySelector("[data-none]");
  const flat = (s) => s.toLowerCase().replace(/[\s!.()]/g, "");
  find.addEventListener("input", () => {
    const q = flat(find.value);
    let n = 0;
    for (const r of rows) n += !(r.hidden = !flat(r.dataset.name).includes(q));
    for (const g of document.querySelectorAll("[data-group]")) g.hidden = !g.querySelector("[data-name]:not([hidden])");
    none.hidden = n > 0;
    find.closest(".games").classList.toggle("finding", !!q);
    document.querySelector("[data-jump]")?.toggleAttribute("hidden", !!q);
  });
}

// 묶음마다 앞의 4개만 보여 주고, 누르면 나머지를 편다.
for (const b of document.querySelectorAll("[data-all]"))
  b.addEventListener("click", () => {
    const list = b.previousElementSibling;
    list.classList.remove("short");
    b.remove();
    list.children[4].querySelector("a").focus();
  });

for (const b of document.querySelectorAll("[data-copy]"))
  b.addEventListener("click", async () => {
    const note = b.closest("[data-note]"), text = note.querySelector("[data-text]"), say = note.querySelector("[role=status]");
    try {
      await navigator.clipboard.writeText(text.innerText.trim());
      say.textContent = "복사했습니다. 보낼 곳에 붙여 넣으세요.";
    } catch {
      getSelection().selectAllChildren(text);
      say.textContent = "글을 골라 두었습니다. 길게 누르거나 Ctrl+C로 복사하세요.";
    }
  });
