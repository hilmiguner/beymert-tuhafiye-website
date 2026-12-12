import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

function moduleUrl(path, imports = {}) {
  let source = readFileSync(path, "utf8");
  for (const [alias, url] of Object.entries(imports)) source = source.replaceAll('"' + alias + '"', JSON.stringify(url));
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return "data:text/javascript;base64," + Buffer.from(js).toString("base64");
}
const profileUrl = moduleUrl("src/lib/cms-crop-profiles.ts");
const geometryUrl = moduleUrl("src/lib/image-crop-geometry.ts");
const persistenceUrl = moduleUrl("src/lib/cms-image-crops.ts");
const { cropProfiles, cropProfileKey, optimizedMasterSize, galleryTileAspect } = await import(profileUrl);
const { centeredCrop } = await import(geometryUrl);
const { saveNewImageCrops, verifyNewCropSchema } = await import(moduleUrl("src/lib/cms-new-image-crops.ts", {
  "@/lib/cms-crop-profiles": profileUrl,
  "@/lib/image-crop-geometry": geometryUrl,
  "@/lib/cms-image-crops": persistenceUrl,
}));

test("frame profiles are distinct, locked and preserve gallery aspect classification", () => {
  for (const [family, expected] of [["product", 12], ["category", 6], ["concept", 9], ["gallery", 2]]) {
    const profiles = cropProfiles(family, 2000, 1000);
    assert.equal(profiles.length, expected);
    assert.equal(new Set(profiles.map(cropProfileKey)).size, expected);
    assert.ok(profiles.every((profile) => Number.isFinite(profile.aspect) && profile.aspect > 0));
  }
  for (const [w, h, aspect] of [[2000, 1000, 1.6], [1200, 900, 4 / 3], [1000, 1000, 1], [800, 1000, 4 / 5]]) {
    assert.equal(galleryTileAspect(w, h), aspect);
    assert.equal(cropProfiles("gallery", w, h)[0].aspect, aspect);
    assert.equal(cropProfiles("gallery", w, h)[1].aspect, 1);
  }
  assert.deepEqual(optimizedMasterSize(3333, 1111), { width: 2000, height: 667 });
  assert.deepEqual(optimizedMasterSize(800, 600), { width: 800, height: 600 });
});

test("new crops persist together using original source scaled to optimized master", async () => {
  const profiles = cropProfiles("product", 2000, 667).slice(0, 2);
  const drafts = profiles.map((profile) => {
    const frame = { sourceWidth: 3333, sourceHeight: 1111, aspect: profile.aspect };
    return { profile, selection: { frame, rect: centeredCrop(frame, 0.8) } };
  });
  let writes = 0;
  const client = { from(table) {
    assert.equal(table, "cms_image_crops");
    return { async insert(records) {
      writes++;
      assert.equal(records.length, 2);
      for (const row of records) {
        assert.equal(row.media_id, "media");
        assert.equal(row.source_path, "products/fixture.cmsopt.webp");
        assert.equal(row.source_width, 2000);
        assert.equal(row.source_height, 667);
        assert.ok(Math.abs(row.width * 2000 / (row.height * 667) - row.frame_aspect) < 1e-6);
      }
      return { error: null };
    } };
  } };
  const uploaded = { storagePath: "products/fixture.cmsopt.webp", width: 2000, height: 667 };
  await saveNewImageCrops(client, "media", uploaded, []);
  assert.equal(writes, 0);
  await saveNewImageCrops(client, "media", uploaded, drafts);
  assert.equal(writes, 1);
  await assert.rejects(saveNewImageCrops(client, "media", uploaded, [drafts[0], drafts[0]]), /Tekrarlanan/);
  await assert.rejects(saveNewImageCrops(client, "media", { ...uploaded, height: 666 }, drafts), /eşleşmiyor/);
  assert.equal(writes, 1);
});

test("crop schema preflight blocks before any upload when selected crops cannot be stored", async () => {
  let calls = 0;
  const client = { from(table) {
    calls++;
    assert.equal(table, "cms_image_crops");
    return { select() { return { async limit() { return { error: { message: "missing schema" } }; } }; } };
  } };
  await verifyNewCropSchema(client, []);
  assert.equal(calls, 0);
  await assert.rejects(verifyNewCropSchema(client, [{}]), /Henüz fotoğraf yüklenmedi/);
  assert.equal(calls, 1);
});

test("all four file inputs and existing image surfaces route through crop dialog", () => {
  for (const family of ["product", "concept"]) {
    const source = readFileSync("src/components/admin/" + family + "-media-manager.tsx", "utf8");
    assert.match(source, /useNewImageCrop/);
    assert.match(source, /ExistingImageCropButton/);
    assert.ok(source.indexOf("await crop.choose(file)") < source.indexOf("await uploadCmsPhoto("));
    assert.ok(source.indexOf("await verifyNewCropSchema(") < source.indexOf("await uploadCmsPhoto("));
    assert.ok(source.indexOf("await saveNewImageCrops(") < source.indexOf('.from("' + family + '_media")'));
    assert.match(source, /if \(drafts === null\).*return;/);
  }
  for (const file of ["category-cover-editor", "gallery-editor"]) {
    const source = readFileSync("src/components/admin/" + file + ".tsx", "utf8");
    assert.match(source, /useNewImageCrop/);
    assert.match(source, /ExistingImageCropButton/);
    assert.match(source, /chooseWithCrop/);
  }
  const variant = readFileSync("src/components/admin/product-color-variant-manager.tsx", "utf8");
  assert.match(variant, /ExistingImageCropButton mediaId=\{media.mediaId\}/);
  const category = readFileSync("src/lib/category-cover-upload.ts", "utf8");
  assert.ok(category.indexOf("await saveNewImageCrops(") < category.lastIndexOf("await setCategoryCover("));
  const gallery = readFileSync("src/components/admin/gallery-editor.tsx", "utf8");
  assert.ok(gallery.indexOf("await saveNewImageCrops(") < gallery.indexOf("async function onSubmit("));
});
