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
