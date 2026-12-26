import assert from "node:assert/strict";
import { MATRIX, deltaE, difference, hexToRgb, rgbToHex, simulate } from "../src/color.js";

// Sharma, Wu, Dalal (2005) CIEDE2000 검증표에서 고른 쌍
const pairs = [
  [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
  [[50, 0, 0], [50, -1, 2], 2.3669],
  [[50, 2.49, -0.001], [50, -2.49, 0.0009], 7.1792],
  [[50, 2.5, 0], [73, 25, -18], 27.1492],
  [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644],
  [[2.0776, 0.0795, -1.135], [0.9033, -0.0636, -0.5514], 0.9082],
];
for (const [a, b, want] of pairs) assert.ok(Math.abs(deltaE(a, b) - want) < 1e-4, `${deltaE(a, b)} != ${want}`);

// 각 행의 합이 1이면 흰색과 회색은 그대로다
for (const m of Object.values(MATRIX))
  for (const i of [0, 3, 6]) assert.ok(Math.abs(m[i] + m[i + 1] + m[i + 2] - 1) < 1e-5);
assert.deepEqual(simulate([128, 128, 128], "deutan"), [128, 128, 128]);
assert.deepEqual(simulate([10, 20, 30], "none"), [10, 20, 30]);
assert.equal(rgbToHex(hexToRgb("#0a4f9e")), "#0a4f9e");

// 비슷한 밝기의 빨강과 초록은 가까워지고 파랑과 노랑은 멀리 남는다
const red = hexToRgb("#c0392b"), green = hexToRgb("#5d7a1f"), blue = hexToRgb("#1f4fa3"), yellow = hexToRgb("#f2c200");
assert.ok(difference(red, green, "deutan") < difference(red, green, "none") / 2);
assert.ok(difference(blue, yellow, "deutan") > 40);
console.log("색 계산 시험 통과");
