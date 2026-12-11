import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync("src/lib/product-seo.ts", "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { getProductSeo, improveProductImageAlts, resolveProductCategories } = await import(
  "data:text/javascript;base64," + Buffer.from(js).toString("base64")
);

test("metadata preserves CMS copy, handles long and short descriptions and uses real social images", () => {
  const product = {
    slug: "new-product", name: "  Örnek  Ürün ",
    shortDescription: "Kısa.", description: "Ürünün mevcut CMS açıklamasında yer alan ayrıntılı ve doğrulanmış içerik.",
    images: [{ src: "https://example.com/image.webp", alt: "Gerçek fotoğraf" }],
  };
  const seo = getProductSeo(product);
  assert.equal(seo.title, "Örnek Ürün – Gemlik");
  assert.match(seo.description, /ayrıntılı/);
  assert.deepEqual(seo.image, { url: "https://example.com/image.webp", alt: "Gerçek fotoğraf" });
  assert.equal(getProductSeo({ ...product, images: [] }).image, undefined);
  assert.equal(getProductSeo({ ...product, images: [{ src: "data:image/svg+xml,placeholder", alt: "fake" }] }).image, undefined);
  const long = getProductSeo({ ...product, shortDescription: "Uzun açıklama ".repeat(50) });
  assert.ok(long.description.length <= 160);
  assert.match(long.description, /…$/);
  const medium = "Ürün açıklaması ".repeat(9).trim() + ".";
  assert.ok(getProductSeo({ ...product, shortDescription: medium }).description.startsWith(medium));
});

test("reviewed copy stops applying after the CMS description changes", () => {
  const fixture = {
    slug: "balon-bandi", name: "Balon Bandı",
    shortDescription: "Balon bandı; doğum günü, baby shower, cinsiyet partisi, söz, nişan, düğün ve tüm özel gün organizasyonlarında balonları birbirine sabitlemek için kullanılan çift taraflı yapışkanlı süsleme malzemesidir. Özellikle küçük balonları büyük balonların üzerine yerleştirmek, balon zincirlerini ilave balon eklemek ve dekoratif balon tasarımları hazırlamak için pratik kullanım sağlar.",
    description: "Existing",
  };
  assert.match(getProductSeo(fixture).description, /Çift taraflı yapışkanlı balon bandı/);
  assert.match(getProductSeo({ ...fixture, shortDescription: "Yeni CMS açıklaması; operatör tarafından güncellenen mevcut ürün bilgisi." }).description, /Yeni CMS açıklaması/);
});

test("only grounded captions replace weak or repeated alt text; photos and order are unchanged", () => {
  const images = [
    { src: "a.webp", alt: "Örnek Ürün görseli", caption: "Kırmızı model" },
    { src: "b.webp", alt: "Örnek Ürün görseli", caption: "Mavi model" },
    { src: "c.webp", alt: "ornek-urun görseli" },
    { src: "d.webp", alt: "Özgün açıklama", caption: "Başka bir açıklama" },
    { src: "e.webp", alt: "Örnek Ürün görseli" },
  ];
  const result = improveProductImageAlts(images, { slug: "ornek-urun", name: "Örnek Ürün" });
  assert.deepEqual(result.map(x => x.alt), ["Kırmızı model", "Mavi model", "Örnek Ürün görseli", "Özgün açıklama", "Örnek Ürün görseli"]);
  assert.deepEqual(result.map(x => x.src), images.map(x => x.src));
  assert.equal(images[0].alt, "Örnek Ürün görseli");
});

test("breadcrumbs prioritize the deepest published assignment and do not link unavailable slugs", () => {
  const categories = [
    { slug: "root", level: 1, sortOrder: 1 },
    { slug: "child", level: 2, parentSlug: "root", sortOrder: 2 },
    { slug: "other", level: 2, sortOrder: 3 },
  ];
  const result = resolveProductCategories({ categorySlug: "root", categorySlugs: ["root", "child", "draft", "other"] }, categories);
  assert.deepEqual(result.map(x => x.slug), ["child", "other", "root"]);
  assert.deepEqual(resolveProductCategories({ categorySlug: "missing", categorySlugs: ["draft"] }, categories), []);
  assert.equal(resolveProductCategories({ categorySlug: "other", categorySlugs: ["child"] }, categories)[0].slug, "other");
});
