// 내 게임 사진 확인. 사진은 이 기기 안에서만 처리하고 어디에도 보내지 않는다.
import { MATRIX, difference, rgbToHex, simulate, toByte, toLinear } from "./color.js";
import { verdict } from "./verdict.js";

const LIN = Float32Array.from({ length: 256 }, (_, i) => toLinear(i));
const OUT = Uint8ClampedArray.from({ length: 4097 }, (_, i) => toByte(i / 4096));
const out = (v) => OUT[v <= 0 ? 0 : v >= 1 ? 4096 : (v * 4096) | 0];

export function simulatePixels(data, type) {
  const m = MATRIX[type];
  const res = new Uint8ClampedArray(data);
  if (!m) return res;
  for (let i = 0; i < data.length; i += 4) {
    const r = LIN[data[i]], g = LIN[data[i + 1]], b = LIN[data[i + 2]];
    res[i] = out(m[0] * r + m[1] * g + m[2] * b);
    res[i + 1] = out(m[3] * r + m[4] * g + m[5] * b);
    res[i + 2] = out(m[6] * r + m[7] * g + m[8] * b);
  }
  return res;
}

/** 누른 곳 둘레 색의 중앙값. 번쩍이는 점 하나에 흔들리지 않는다. */
export function sampleAt(img, x, y, radius = 5) {
  const ch = [[], [], []];
  for (let j = Math.max(0, y - radius); j <= Math.min(img.height - 1, y + radius); j++)
    for (let i = Math.max(0, x - radius); i <= Math.min(img.width - 1, x + radius); i++)
      for (let c = 0; c < 3; c++) ch[c].push(img.data[(j * img.width + i) * 4 + c]);
  return ch.map((a) => a.sort((p, q) => p - q)[a.length >> 1]);
}

export function start(root) {
  const $ = (s) => root.querySelector(s);
  const canvas = $("canvas"), ctx = canvas.getContext("2d", { willReadFrequently: true });
  const msg = $("[data-msg]"), list = $("[data-pairs]");
  const say = (t) => { msg.textContent = t; };
  let original = null, picks = [];
  const type = () => $("input[name=eye]:checked").value;

  function draw() {
    if (!original) return;
    ctx.putImageData(new ImageData(simulatePixels(original.data, type()), original.width, original.height), 0, 0);
    const k = canvas.width / (canvas.getBoundingClientRect().width || canvas.width); // 화면에서 늘 같은 크기로
    ctx.font = `700 ${16 * k}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    picks.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 13 * k, 0, 7);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.lineWidth = 2.5 * k;
      ctx.strokeStyle = "#111";
      ctx.stroke();
      ctx.fillStyle = "#111";
      ctx.fillText(i + 1, p.x, p.y + k);
    });
  }

  function pairs() {
    list.replaceChildren();
    const eye = type() === "none" ? "deutan" : type();
    const rows = [];
    for (let i = 0; i < picks.length; i++)
      for (let j = i + 1; j < picks.length; j++)
        rows.push({ i, j, d: difference(picks[i].rgb, picks[j].rgb, eye) });
    for (const { i, j, d } of rows.sort((a, b) => a.d - b.d)) {
      const li = document.createElement("li");
      for (const k of [i, j]) {
        const s = document.createElement("span");
        s.className = "chip";
        s.style.background = rgbToHex(simulate(picks[k].rgb, eye));
        s.textContent = k + 1;
        li.append(s);
      }
      const v = verdict(d);
      li.dataset.level = v.level;
      li.append(` ${v.text}`);
      list.append(li);
    }
    if (picks.length === 1) say("좋습니다. 견줄 색을 하나 더 누르세요.");
    if (picks.length > 1) say(eye === type() ? "" : "아래는 초록 쪽이 약한 눈으로 본 결과입니다.");
  }

  $("input[type=file]").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    say("사진을 여는 중입니다.");
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      const k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
      canvas.width = Math.round(bmp.width * k);
      canvas.height = Math.round(bmp.height * k);
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      original = ctx.getImageData(0, 0, canvas.width, canvas.height);
      picks = [];
      root.classList.add("has-photo");
      draw();
      pairs();
      say("사진에서 헷갈릴 것 같은 말이나 카드를 차례로 누르세요.");
    } catch {
      say("이 사진은 열 수 없습니다. JPG나 PNG로 다시 골라 주세요.");
    }
  });
  canvas.addEventListener("click", (e) => {
    if (!original) return;
    const r = canvas.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) * canvas.width) / r.width);
    const y = Math.round(((e.clientY - r.top) * canvas.height) / r.height);
    if (picks.length === 8) return say("여덟 곳까지 고를 수 있습니다. 지우고 다시 골라 주세요.");
    picks.push({ x, y, rgb: sampleAt(original, x, y) });
    draw();
    pairs();
  });
  root.querySelectorAll("input[name=eye]").forEach((r) => r.addEventListener("change", () => { draw(); pairs(); }));
  $("[data-clear]").addEventListener("click", () => { picks = []; draw(); pairs(); say("고른 곳을 지웠습니다."); });
}
