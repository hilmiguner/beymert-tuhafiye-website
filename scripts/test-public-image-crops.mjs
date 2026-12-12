import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

function moduleUrl(path, replacements = []) {
  let source = readFileSync(path, "utf8");
  for (const [before, after] of replacements) {
    assert.ok(source.includes(before), "Test fixture import not found: " + before);
    source = source.replace(before, after);
  }
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return "data:text/javascript;base64," + Buffer.from(js).toString("base64");
}
const layoutUrl = moduleUrl("src/lib/public-image-crop-layout.ts");
const persistenceUrl = moduleUrl("src/lib/cms-image-crops.ts");
const { selectPublicCrop, cropCssValues, cropCssVariables } = await import(layoutUrl);
const { publicCropsFor, loadPublicCropIndex } = await import(moduleUrl("src/lib/public-image-crops.ts", [
  ['import { cache } from "react";', 'const cache = fn => fn;'],
  ['import { createPublicSupabaseClient } from "@/lib/supabase/public";', 'const createPublicSupabaseClient = () => globalThis.__cropTestClient;'],
  ['"@/lib/cms-image-crops"', JSON.stringify(persistenceUrl)],
]));

const mobile = { context: "product-hero", viewport: "mobile", sourceWidth: 2000, sourceHeight: 1000, rect: { x: 0.1, y: 0.2, width: 0.3, height: 0.6 } };
const desktop = { ...mobile, viewport: "desktop", rect: { x: 0.6, y: 0.1, width: 0.3, height: 0.6 } };
const fallback = { ...mobile, viewport: "default" };
const row = { media_id: "media", context: mobile.context, viewport: mobile.viewport, source_path: "products/image.cmsopt.webp",
  source_width: mobile.sourceWidth, source_height: mobile.sourceHeight, frame_aspect: 1, ...mobile.rect, revision: "rev" };

test("exact context/device wins; default then closest device, never another context", () => {
  assert.equal(selectPublicCrop([mobile, desktop, fallback], "product-hero", "desktop"), desktop);
  assert.equal(selectPublicCrop([mobile, desktop, fallback], "product-hero", "tablet"), fallback);
  assert.equal(selectPublicCrop([desktop], "product-hero", "mobile"), desktop);
  assert.equal(selectPublicCrop([mobile, desktop], "product-hero", "tablet"), mobile);
  assert.equal(selectPublicCrop([mobile], "product-card", "mobile"), undefined);
  assert.equal(cropCssVariables([mobile], "product-card"), null);
  assert.equal(Object.keys(cropCssVariables([mobile], "product-hero")).length, 12);
});

function evaluateMax(expression, width, height) {
  const match = /^max\(([^,]+)cqw, ([^)]+)cqh\)$/.exec(expression);
  assert.ok(match);
  return Math.max(Number(match[1]) * width / 100, Number(match[2]) * height / 100);
}
test("actual frame geometry fills without stretching or exposing pixels outside saved rectangle", () => {
  const cases = [mobile, desktop, { ...mobile, sourceWidth: 1000, sourceHeight: 2000, rect: { x: 0.1, y: 0.2, width: 0.6, height: 0.3 } }];
  for (const crop of cases) {
    const css = cropCssValues(crop);
    for (const [w, h] of [[240, 240], [350, 288], [1184, 176], [220, 416], [601.4, 384.2], [1, 1]]) {
      const iw = evaluateMax(css.width, w, h), ih = evaluateMax(css.height, w, h);
      const eps = 1e-9;
      assert.ok(Math.abs(iw / ih - crop.sourceWidth / crop.sourceHeight) < eps);
      const cx = -parseFloat(css.x) / 100, cy = -parseFloat(css.y) / 100;
      assert.ok(cx - w / iw / 2 >= crop.rect.x - eps);
      assert.ok(cx + w / iw / 2 <= crop.rect.x + crop.rect.width + eps);
      assert.ok(cy - h / ih / 2 >= crop.rect.y - eps);
      assert.ok(cy + h / ih / 2 <= crop.rect.y + crop.rect.height + eps);
      if (w === h) {
        assert.ok(Math.abs(w / iw - crop.rect.width) < eps);
        assert.ok(Math.abs(h / ih - crop.rect.height) < eps);
      }
    }
  }
});

test("public data rejects stale source, dimensions, invalid coordinates and other contexts", () => {
  const index = new Map([["media", [row, { ...row, source_path: "old.webp" }, { ...row, source_width: 123 }, { ...row, width: 0.9 }, { ...row, context: "category-card" }, { ...row, viewport: "unknown" }]]]);
  assert.deepEqual(publicCropsFor(index, "media", row.source_path, 2000, 1000, "product"), [mobile]);
  assert.equal(publicCropsFor(index, "media", "replacement.webp", 2000, 1000, "product"), undefined);
  assert.equal(publicCropsFor(index, "missing", row.source_path, 2000, 1000, "product"), undefined);
  assert.deepEqual(publicCropsFor(new Map([["media", [row]]]), "media", row.source_path, null, null, "product"), [mobile]);
});

test("public crop index pages deterministically and fails open only to original images", async () => {
  const calls = [];
  const first = Array.from({ length: 500 }, (_, i) => ({ ...row, media_id: String(i) }));
  globalThis.__cropTestClient = { from(table) {
    assert.equal(table, "cms_image_crops");
    const query = { select: () => query, order: (column) => { calls.push(column); return query; },
      range: async (start, end) => { calls.push([start, end]); return { data: start === 0 ? first : [row], error: null }; } };
    return query;
  } };
  try {
    assert.equal((await loadPublicCropIndex()).size, 501);
    assert.deepEqual(calls, ["media_id", "context", "viewport", [0, 499], "media_id", "context", "viewport", [500, 999]]);
    globalThis.__cropTestClient = { from() { const query = { select: () => query, order: () => query, range: async () => ({ error: { code: "PGRST205" } }) }; return query; } };
    assert.equal((await loadPublicCropIndex()).size, 0);
    globalThis.__cropTestClient = null;
    assert.equal((await loadPublicCropIndex()).size, 0);
  } finally { delete globalThis.__cropTestClient; }
});

test("public adapters and call sites carry crop context while expanded views retain their original fit", () => {
  for (const family of ["products", "categories", "concepts", "gallery"]) {
    const source = readFileSync("src/lib/public-" + family + ".ts", "utf8");
    assert.match(source, /await loadPublicCropIndex\(\)/);
    assert.match(source, /publicCropsFor\(/);
  }
  const hero = readFileSync("src/components/products/product-variant-hero.tsx", "utf8");
  assert.match(hero, /image=\{activeImage\}\s+cropContext="product-hero"/);
  assert.match(hero, /image=\{lightboxImage\}\s+fit="contain"/);
  const gallery = readFileSync("src/components/products/product-gallery.tsx", "utf8");
  assert.match(gallery, /cropContext=\{index === 0 \? "product-gallery-primary" : "product-gallery-secondary"\}/);
  assert.match(gallery, /image=\{activeImage\}\s+fit="contain"/);
  const artwork = readFileSync("src/components/gallery/gallery-artwork.tsx", "utf8");
  assert.match(artwork, /cropContext=\{fill \? undefined : featured \? "gallery-featured" : "gallery-tile"\}/);
  const image = readFileSync("src/components/media/content-image.tsx", "utf8");
  assert.match(image, /if \(!cropStyle\) return content;/);
  assert.match(image, /loader=\{isPreoptimizedCmsImageUrl\(image\.src\) \? cmsImageLoader : undefined\}/);
  assert.match(image, /unoptimized=\{isLegacyCmsImageUrl\(image\.src\)\}/);
  const css = readFileSync("src/app/globals.css", "utf8");
  assert.match(css, /container-type: size/);
  assert.match(css, /\.bt-crop-frame,\s*\.bt-crop-source\s*\{\s*position: absolute;\s*inset: 0;/);
});
