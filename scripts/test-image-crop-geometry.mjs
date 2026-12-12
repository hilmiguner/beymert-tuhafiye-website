import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync("src/lib/image-crop-geometry.ts", "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { centeredCrop, normalizeCrop, cropFraction, moveCrop, resizeCrop } = await import(
  "data:text/javascript;base64," + Buffer.from(js).toString("base64")
);

const epsilon = 1e-9;
const close = (a, b) => assert.ok(Math.abs(a - b) < epsilon, `${a} != ${b}`);
const frames = [1, 4 / 3, 4 / 5, 16 / 10, 16 / 9].flatMap((aspect) =>
  [[2400, 1200], [1200, 2400], [1200, 1200]].map(([sourceWidth, sourceHeight]) =>
    ({ sourceWidth, sourceHeight, aspect }),
  ),
);

function validate(frame, rect) {
  assert.ok(rect.x >= -epsilon && rect.y >= -epsilon);
  assert.ok(rect.width > 0 && rect.height > 0);
  assert.ok(rect.x + rect.width <= 1 + epsilon && rect.y + rect.height <= 1 + epsilon);
  close(rect.width * frame.sourceWidth / (rect.height * frame.sourceHeight), frame.aspect);
}

test("default crop has the exact target pixel aspect and fits the original", () => {
  for (const frame of frames) {
    const rect = centeredCrop(frame);
    validate(frame, rect);
    close(Math.max(rect.width, rect.height), 1);
    close(rect.x + rect.width / 2, 0.5);
    close(rect.y + rect.height / 2, 0.5);
  }
});

test("moving and scaling cannot exceed the source or change the aspect", () => {
  for (const frame of frames) {
    for (const fraction of [-2, 0, 0.25, 0.75, 2]) {
      const rect = centeredCrop(frame, fraction);
      const moved = moveCrop(frame, rect, { x: 2, y: -2 });
      validate(frame, moved);
      close(moved.width, rect.width);
      close(moved.height, rect.height);
      close(moved.x + moved.width, 1);
      close(moved.y, 0);
      assert.ok(cropFraction(frame, moved) >= 0.08 - epsilon);
    }
  }
});

test("all corner handles preserve ratio, bounds and opposite anchor", () => {
  for (const frame of frames) {
    const original = centeredCrop(frame, 0.5);
    for (const corner of ["nw", "ne", "sw", "se"]) {
      const east = corner.endsWith("e");
      const south = corner.startsWith("s");
      for (const delta of [{ x: 0, y: 0 }, { x: 0.2, y: 0.1 }, { x: -2, y: 2 }, { x: 2, y: -2 }]) {
        const rect = resizeCrop(frame, original, corner, delta);
        validate(frame, rect);
        close(east ? rect.x : rect.x + rect.width, east ? original.x : original.x + original.width);
        close(south ? rect.y : rect.y + rect.height, south ? original.y : original.y + original.height);
        if (!delta.x && !delta.y) close(rect.width, original.width);
      }
    }
  }
});

test("stored crops are normalized and invalid values fail safely", () => {
  for (const frame of frames) {
    for (const input of [null, { x: NaN, y: 0, width: 1, height: 1 }, { x: -1, y: 5, width: 2, height: 2 }]) {
      validate(frame, normalizeCrop(frame, input));
    }
    const saved = centeredCrop(frame, 0.45, { x: 0.6, y: 0.4 });
    const next = normalizeCrop(frame, saved);
    for (const key of ["x", "y", "width", "height"]) close(saved[key], next[key]);
  }
  assert.throws(() => centeredCrop({ sourceWidth: 0, sourceHeight: 1, aspect: 1 }), /Invalid/);
  assert.throws(() => centeredCrop({ sourceWidth: 1, sourceHeight: 1, aspect: Infinity }), /Invalid/);
});
