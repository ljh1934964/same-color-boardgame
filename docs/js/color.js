// 색각이상 시뮬레이션과 색 차이 계산. 화면과 시험, 빌드가 같은 파일을 쓴다.
// 행렬: Machado, Oliveira, Fernandes (2009). 선형 RGB에 적용한다.
export const MATRIX = {
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  protan6: [0.38545, 0.769005, -0.154455, 0.100526, 0.829802, 0.069673, -0.007442, -0.02219, 1.029632],
  deutan6: [0.498864, 0.674741, -0.173604, 0.205199, 0.754872, 0.039929, -0.011131, 0.030969, 0.980162],
};

export const toLinear = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const toByte = (v) => {
  v = Math.min(1, Math.max(0, v));
  return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
};
export const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const rgbToHex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");

export function simulate(rgb, type) {
  const m = MATRIX[type];
  if (!m) return rgb;
  const [r, g, b] = rgb.map(toLinear);
  return [0, 3, 6].map((i) => toByte(m[i] * r + m[i + 1] * g + m[i + 2] * b));
}

export function lab(rgb) {
  const [r, g, b] = rgb.map(toLinear);
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047);
  const y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b);
  const z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

const deg = 180 / Math.PI;
export function deltaE([L1, a1, b1], [L2, a2, b2]) {
  const Cm = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const A1 = a1 * (1 + G), A2 = a2 * (1 + G);
  const C1 = Math.hypot(A1, b1), C2 = Math.hypot(A2, b2);
  const hue = (b, a) => (a === 0 && b === 0 ? 0 : (Math.atan2(b, a) * deg + 360) % 360);
  const h1 = hue(b1, A1), h2 = hue(b2, A2);
  let dh = C1 * C2 === 0 ? 0 : h2 - h1;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(C1 * C2) * Math.sin(dh / 2 / deg);
  const Lp = (L1 + L2) / 2, Cp = (C1 + C2) / 2;
  let hp = h1 + h2;
  if (C1 * C2 !== 0) hp = Math.abs(h1 - h2) <= 180 ? hp / 2 : hp < 360 ? (hp + 360) / 2 : (hp - 360) / 2;
  const cos = (d) => Math.cos(d / deg);
  const T = 1 - 0.17 * cos(hp - 30) + 0.24 * cos(2 * hp) + 0.32 * cos(3 * hp + 6) - 0.2 * cos(4 * hp - 63);
  const Sl = 1 + (0.015 * (Lp - 50) ** 2) / Math.sqrt(20 + (Lp - 50) ** 2);
  const Sc = 1 + 0.045 * Cp, Sh = 1 + 0.015 * Cp * T;
  const Rt = -2 * Math.sqrt(Cp ** 7 / (Cp ** 7 + 25 ** 7)) * Math.sin((60 * Math.exp(-(((hp - 275) / 25) ** 2))) / deg);
  const l = (L2 - L1) / Sl, c = (C2 - C1) / Sc, h = dH / Sh;
  return Math.sqrt(l * l + c * c + h * h + Rt * c * h);
}

/** 두 색이 그 사람 눈에 얼마나 달라 보이는지 (0이면 같은 색) */
export const difference = (a, b, type) => deltaE(lab(simulate(a, type)), lab(simulate(b, type)));
