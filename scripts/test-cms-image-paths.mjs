import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync("src/lib/cms-image-paths.ts", "utf8");
const output = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { cmsImageLoader, cmsImageStoragePaths, isPreoptimizedCmsImageUrl, isLegacyCmsImageUrl } =
  await import("data:text/javascript;base64," + Buffer.from(output).toString("base64"));

const root =
  "https://vvkrtkgxplcdgxvzmrgv.supabase.co/storage/v1/object/public/cms-media/products/123/example.cmsopt.webp";

test("optimized master uses exactly three precomputed CDN paths", () => {
  assert.equal(isPreoptimizedCmsImageUrl(root), true);
  assert.equal(cmsImageLoader({ src: root, width: 384, quality: 75 }), root.replace(".cmsopt.webp", ".cmsopt-640.webp"));
  assert.equal(cmsImageLoader({ src: root, width: 828, quality: 75 }), root.replace(".cmsopt.webp", ".cmsopt-1200.webp"));
  assert.equal(cmsImageLoader({ src: root, width: 1920, quality: 75 }), root);
  for (const width of [320, 640, 828, 1200, 1920, 2048, 3840]) {
    assert.ok(!cmsImageLoader({ src: root, width, quality: 75 }).includes("/_next/image"));
  }
});

test("old images do not masquerade as optimized images", () => {
  const legacy = root.replace(".cmsopt.webp", ".png");
  assert.equal(isPreoptimizedCmsImageUrl(legacy), false);
  assert.equal(cmsImageLoader({ src: legacy, width: 640, quality: 75 }), legacy);
  assert.deepEqual(cmsImageStoragePaths("products/test/photo.png"), ["products/test/photo.png"]);
});

test("precomputed sizes have deterministic cleanup paths", () => {
  assert.deepEqual(cmsImageStoragePaths("products/test/photo.cmsopt.webp"), [
    "products/test/photo.cmsopt.webp",
    "products/test/photo.cmsopt-640.webp",
    "products/test/photo.cmsopt-1200.webp",
  ]);
});

test("only HTTPS public CMS image links activate the custom loader", () => {
  assert.equal(isPreoptimizedCmsImageUrl("https://example.com/photo.cmsopt.webp"), false);
  assert.equal(isPreoptimizedCmsImageUrl("http://example.com/storage/v1/object/public/cms-media/photo.cmsopt.webp"), false);
  assert.equal(isPreoptimizedCmsImageUrl("https://example.com/storage/v1/object/public/cms-media/photo.cmsopt.webp"), true);
  assert.equal(isPreoptimizedCmsImageUrl("/media/scene-01.cmsopt.webp"), false);
});

test("CMS image component keeps custom loader behind the client boundary", () => {
  const component = readFileSync("src/components/media/content-image.tsx", "utf8");
  assert.match(component, /^"use client";/);
  assert.match(component, /loader=\{isPreoptimizedCmsImageUrl\(image\.src\) \? cmsImageLoader : undefined\}/);
  assert.match(component, /unoptimized=\{isLegacyCmsImageUrl\(image\.src\)\}/);
});

test("tiny static showcase images bypass Vercel Image Optimization", () => {
  const source = readFileSync("src/components/sections/animated-showcase-section.tsx", "utf8");
  const imageTags = [...source.matchAll(/<Image\b[\s\S]*?\/>/g)].map((match) => match[0]);

  // Both mobile and desktop copies of each story image must bypass /_next/image.
  assert.equal(imageTags.length, 2);
  for (const tag of imageTags) {
    assert.match(tag, /\bunoptimized\b/);
    assert.match(tag, /src=\{step\.image\}/);
    assert.match(tag, /\bfill\b/);
    assert.match(tag, /\bsizes=/);
  }

  const imagePaths = [...source.matchAll(/image:\s*"(\/media\/scroll-story\/[^"]+\.webp)"/g)]
    .map((match) => match[1]);
  assert.equal(imagePaths.length, 4);

  // Direct delivery is appropriate only while each existing image stays tiny.
  for (const imagePath of imagePaths) {
    const size = statSync(`public${imagePath}`).size;
    assert.ok(size > 0 && size <= 20 * 1024, `${imagePath} must remain <= 20 KiB (got ${size})`);
  }
});


test("legacy public CMS images bypass Vercel optimizer without altering optimized URLs", () => {
  const legacy = root.replace(".cmsopt.webp", ".png");
  assert.equal(isLegacyCmsImageUrl(legacy), true);
  assert.equal(isLegacyCmsImageUrl(root), false);
  assert.equal(isLegacyCmsImageUrl(root.replace(".cmsopt.webp", ".cmsopt-640.webp")), true);
  assert.equal(isLegacyCmsImageUrl(root.replace(".cmsopt.webp", ".jpg")), true);
  assert.equal(isLegacyCmsImageUrl("https://example.com/not-cms/photo.png"), false);
  assert.equal(isLegacyCmsImageUrl("http://example.com/storage/v1/object/public/cms-media/image.png"), false);
  assert.equal(isLegacyCmsImageUrl("/media/scroll-story/story.webp"), false);
  assert.equal(isLegacyCmsImageUrl("not a url"), false);
});


test("CMS uploads never silently fall back to unoptimized originals", async () => {
  const uploadSource = readFileSync("src/lib/cms-image-upload.ts", "utf8");
  const transformed = ts.transpileModule(
    uploadSource.replace('import { cmsImageStoragePaths } from "@/lib/cms-image-paths";', 'const cmsImageStoragePaths = (path) => [path];'),
    { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } },
  ).outputText;
  const { uploadCmsPhoto } = await import("data:text/javascript;base64," + Buffer.from(transformed).toString("base64"));
  let storageCalls = 0;
  const client = { storage: { from() { storageCalls++; throw new Error("Unexpected storage call"); } } };
  await assert.rejects(uploadCmsPhoto(client, new File(["invalid"], "photo.png", { type: "image/png" }), "products/test"), /optimizasyonunu desteklemiyor/);
  assert.equal(storageCalls, 0);
  assert.doesNotMatch(uploadSource, /return fallback|preoptimized:\s*false|data:\s*file/);
  assert.match(uploadSource, /mimeType:\s*"image\/webp"/);
});


test("category cover mapping supports CMS alt text, size, missing cover and direct CDN variants", async () => {
  const source = readFileSync("src/lib/category-cover-image.ts", "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const { categoryCoverImage } = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
  const media = { id: "cover", storage_path: "categories/test/cover.cmsopt.webp", alt_text: "Balon fotoğrafı", width: 1200, height: 800 };
  const url = (p) => "https://example.supabase.co/storage/v1/object/public/cms-media/" + p;
  const result = categoryCoverImage(media, "Balon", url);
  assert.deepEqual(result, { mediaId: "cover", src: url(media.storage_path), alt: media.alt_text, width: 1200, height: 800 });
  assert.equal(categoryCoverImage(null, "Balon", url), undefined);
  assert.equal(categoryCoverImage({ ...media, alt_text: "" }, "Balon", url).alt, "Balon kategori görseli");
  assert.equal(cmsImageLoader({ src: result.src, width: 640 }), url("categories/test/cover.cmsopt-640.webp"));
  assert.equal(cmsImageLoader({ src: result.src, width: 1200 }), url("categories/test/cover.cmsopt-1200.webp"));
  assert.equal(cmsImageLoader({ src: result.src, width: 2000 }), result.src);
});

test("category cover writes require expected cover and never delete existing assets", async () => {
  const source = readFileSync("src/lib/category-cover-upload.ts", "utf8");
  const js = ts.transpileModule(
    source.replace('import { uploadCmsPhoto } from "@/lib/cms-image-upload";', 'const uploadCmsPhoto = async () => { throw Error("unexpected upload"); };')
      .replace('import { saveNewImageCrops, verifyNewCropSchema } from "@/lib/cms-new-image-crops";', 'const saveNewImageCrops = async () => { throw Error("unexpected crop write"); }; const verifyNewCropSchema = async () => { throw Error("unexpected crop preflight"); };'),
    { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } },
  ).outputText;
  const { setCategoryCover, validateCategoryCover, uploadCategoryCover } = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
  const calls = [];
  let row = { id: "cat" };
  const query = {
    update(v) { calls.push(["update", v]); return this; },
    eq(k,v) { calls.push(["eq",k,v]); return this; },
    is(k,v) { calls.push(["is",k,v]); return this; },
    select(k) { calls.push(["select",k]); return this; },
    async maybeSingle() { return { data: row, error: null }; },
  };
  const client = { from(t) { assert.equal(t, "categories"); return query; } };
  await setCategoryCover(client, "cat", null, "new");
  assert.deepEqual(calls, [["update", { cover_media_id: "new" }], ["eq","id","cat"], ["is","cover_media_id",null], ["select","id"]]);
  calls.length = 0;
  await setCategoryCover(client, "cat", "old", null);
  assert.deepEqual(calls, [["update", { cover_media_id: null }], ["eq","id","cat"], ["eq","cover_media_id","old"], ["select","id"]]);
  row = null;
  await assert.rejects(setCategoryCover(client, "cat", "old", "new"), /başka bir oturumda/);
  const bad = new File(["x"], "bad.txt", { type: "text/plain" });
  assert.throws(() => validateCategoryCover(bad), /8 MB/);
  await assert.rejects(uploadCategoryCover({}, "cat", null, bad, "alt"), /8 MB/);
  assert.doesNotMatch(source, /\.delete\(|\.remove\(|removeCmsPhoto/);
  assert.match(source, /uploadCmsPhoto\(supabase, file, "categories\/" \+ categoryId\)/);
});

test("category public and admin surfaces connect cover metadata without changing fallback", () => {
  const publicSource = readFileSync("src/lib/public-categories.ts", "utf8");
  const admin = readFileSync("src/app/admin/(protected)/kategoriler/[id]/page.tsx", "utf8");
  const media = readFileSync("src/components/categories/category-media.tsx", "utf8");
  assert.match(publicSource, /media_assets!categories_cover_media_id_fkey/);
  assert.match(publicSource, /\.eq\("status", "published"\)/);
  assert.match(publicSource, /categoryCoverImage\(row\.media_assets, row\.name, publicUrl\) \?\? fallback\?\.coverImage/);
  assert.match(admin, /<CategoryCoverEditor/);
  assert.match(media, /<CategoryArtwork/);
  assert.match(media, /<ContentImageView/);
});
