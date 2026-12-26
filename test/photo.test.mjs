import assert from "node:assert/strict";
import { sampleAt, simulatePixels } from "../src/photo.js";
import { simulate } from "../src/color.js";
import { verdict } from "../src/verdict.js";

const px = new Uint8ClampedArray([192, 57, 43, 255, 31, 79, 163, 128, 0, 0, 0, 255, 255, 255, 255, 255]);
const got = simulatePixels(px, "deutan");
for (let i = 0; i < px.length; i += 4) {
  simulate([...px.slice(i, i + 3)], "deutan").forEach((v, c) => assert.ok(Math.abs(v - got[i + c]) <= 3, `${v} ${got[i + c]}`));
  assert.equal(got[i + 3], px[i + 3]);
}
assert.deepEqual([...simulatePixels(px, "none")], [...px]);

// 모서리에서도 읽고, 번쩍이는 점 하나는 무시한다
const img = { width: 20, height: 20, data: new Uint8ClampedArray(1600).fill(90) };
img.data.set([255, 255, 255], (10 * 20 + 10) * 4);
assert.deepEqual(sampleAt(img, 10, 10), [90, 90, 90]);
assert.deepEqual(sampleAt(img, 0, 19), [90, 90, 90]);
assert.deepEqual([9.9, 10, 20].map((d) => verdict(d).level), ["hard", "close", "ok"]);
console.log("사진 확인 시험 통과");
