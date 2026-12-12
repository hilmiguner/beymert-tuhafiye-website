import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync("src/lib/cms-image-crops.ts", "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { buildCropInsert, cropForSource, readImageCrop, saveImageCrop, resetImageCrop, readPublicImageCrops } = await import(
  "data:text/javascript;base64," + Buffer.from(js).toString("base64")
);

const key = { mediaId: "fixture-id", context: "product-hero", viewport: "mobile" };
const asset = { path: "products/fixture.cmsopt.webp", width: 2000, height: 1000 };
const selection = { frame: { sourceWidth: 2000, sourceHeight: 1000, aspect: 1 }, rect: { x: 0.25, y: 0, width: 0.5, height: 1 } };
const row = { ...buildCropInsert(key, asset, selection), revision: "old-revision" };

function fake(result) {
  const calls = [];
  const query = {
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
    single: () => Promise.resolve(result),
    maybeSingle: () => Promise.resolve(result),
  };
  for (const method of ["select", "eq", "in", "insert", "update", "delete"]) {
    query[method] = (...args) => { calls.push([method, ...args]); return query; };
  }
  return { calls, client: { from: (name) => { calls.push(["from", name]); return query; } } };
}

test("persist source-normalized coordinates only for exact locked aspect", () => {
  assert.deepEqual(cropForSource(row, key, asset), selection);
  assert.equal(cropForSource(row, { ...key, viewport: "desktop" }, asset), null);
  assert.equal(cropForSource(row, key, { ...asset, path: "changed.webp" }), null);
  assert.equal(cropForSource({ ...row, width: 0.2 }, key, asset), null);
  for (const rect of [
    { ...selection.rect, x: NaN },
    { ...selection.rect, x: 0.9 },
    { ...selection.rect, height: 0.5 },
    { ...selection.rect, width: 0 },
  ]) {
    assert.throws(() => buildCropInsert(key, asset, { ...selection, rect }));
  }
  assert.throws(() => buildCropInsert(key, { ...asset, width: 1000 }, selection));
  assert.throws(() => buildCropInsert({ ...key, context: "unknown" }, asset, selection));
});

test("create rejects conflicting insert and update targets exact key and revision", async () => {
  const created = fake({ data: row, error: null });
  assert.deepEqual(await saveImageCrop(created.client, key, asset, selection, null), row);
  assert.ok(created.calls.some(([method]) => method === "insert"));
  assert.ok(!created.calls.some(([method]) => method === "update"));

  const updated = fake({ data: row, error: null });
  await saveImageCrop(updated.client, key, asset, selection, "old-revision");
  for (const [column, value] of [["media_id", key.mediaId], ["context", key.context], ["viewport", key.viewport], ["revision", "old-revision"]]) {
    assert.ok(updated.calls.some((call) => call[0] === "eq" && call[1] === column && call[2] === value));
  }
  assert.ok(!updated.calls.some(([method]) => method === "insert"));
  await assert.rejects(saveImageCrop(fake({ data: null, error: { code: "23505" } }).client, key, asset, selection, null), /başka bir oturumda/);
  await assert.rejects(saveImageCrop(fake({ data: null, error: null }).client, key, asset, selection, "stale"), /başka bir oturumda/);
});

test("reset is revision guarded and touches only crop metadata", async () => {
  const saved = fake({ data: { revision: row.revision }, error: null });
  await resetImageCrop(saved.client, key, row.revision);
  assert.deepEqual(saved.calls.filter(([method]) => method === "from"), [["from", "cms_image_crops"]]);
  assert.ok(saved.calls.some((call) => call[0] === "eq" && call[1] === "revision" && call[2] === row.revision));
  await assert.rejects(resetImageCrop(fake({ data: null, error: null }).client, key, "stale"), /başka bir oturumda/);
});

test("public rollout fallback is restricted to missing schema; admin reads fail explicitly", async () => {
  for (const code of ["42P01", "PGRST205"]) {
    const unavailable = fake({ data: null, error: { code } });
    assert.deepEqual(await readPublicImageCrops(unavailable.client, [key.mediaId]), []);
    await assert.rejects(readImageCrop(unavailable.client, key));
  }
  await assert.rejects(readPublicImageCrops(fake({ data: null, error: { code: "42501" } }).client, [key.mediaId]));
  const result = fake({ data: [row], error: null });
  assert.deepEqual(await readPublicImageCrops(result.client, [key.mediaId, key.mediaId]), [row]);
  assert.deepEqual(result.calls.filter(([method]) => method === "in"), [["in", "media_id", [key.mediaId]]]);
  const empty = fake({ data: [row], error: null });
  assert.deepEqual(await readPublicImageCrops(empty.client, []), []);
  assert.deepEqual(empty.calls, []);
});
