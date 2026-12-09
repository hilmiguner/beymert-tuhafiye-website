import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync("src/lib/category-seo.ts", "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { getCategorySeoContent } = await import(
  "data:text/javascript;base64," + Buffer.from(js).toString("base64")
);

const publishedSlugs = [
  "balonlar-balon-aksesuarlari",
  "parti-malzemeleri",
  "bebek-dogum-urunleri",
  "kina-bekarliga-veda-urunleri",
  "hediyelik-esya",
  "tul-cesitleri-kurdele-tuhafiye-aksesuar",
  "hediye-kutulari-cantalari-paketleme",
  "cicek-buketleri-aranjmanlar",
  "folyo-balonlar",
  "metalik-balonlar",
  "krom-balonlar",
  "retro-balonlar",
  "baskili-ve-diger-lateks-balonlar",
  "balon-aksesuarlari",
  "bannerlar-parti-yazilari",
  "kullan-at-servis-urunleri",
  "masa-ortuleri-masa-etekleri",
  "arka-fon-parti-suslemeleri",
  "parti-ikram-sunum-urunleri",
  "mumlar-pasta-susleri",
  "parti-aksesuarlari",
  "konfeti-parti-efektleri",
  "hediye-kutulari",
  "hediye-cantalari",
  "kutu-sepet-dolgu-ve-susleme-malzemeleri",
];

test("all reviewed CMS categories have distinct, relevant SEO metadata and local links", () => {
  const titles = new Set();
  const descriptions = new Set();
  const headings = new Set();
  const allowedGuides = new Set([
    "/gemlik-parti-malzemeleri|/bursa-parti-malzemeleri",
    "/gemlik-tuhafiye|/bursa-tuhafiye",
  ]);
  for (const slug of publishedSlugs) {
    const seo = getCategorySeoContent({ slug, name: "Fixture", shortDescription: "Fixture description" });
    assert.match(seo.title, /Gemlik/);
    assert.doesNotMatch(seo.description, /Fixture/);
    assert.ok(seo.title.length <= 55, slug);
    assert.ok(seo.description.length >= 85 && seo.description.length <= 165, slug);
    assert.ok(allowedGuides.has(seo.localPageHref + "|" + seo.regionalPageHref), slug);
    assert.ok(seo.localHeading && seo.localDescription, slug);
    assert.ok(!titles.has(seo.title), slug);
    assert.ok(!descriptions.has(seo.description), slug);
    assert.ok(!headings.has(seo.localHeading), slug);
    titles.add(seo.title);
    descriptions.add(seo.description);
    headings.add(seo.localHeading);
  }
  assert.equal(titles.size, 25);
});

test("new or unknown CMS categories use their own copy and safe general links", () => {
  for (const slug of ["future-category", "constructor", "__proto__"]) {
    const result = getCategorySeoContent({ slug, name: "Yeni Ürünler", shortDescription: "Yeni açıklama." });
    assert.equal(result.title, "Yeni Ürünler | Gemlik");
    assert.match(result.description, /Yeni açıklama/);
    assert.equal(result.localPageHref, "/kategoriler");
    assert.equal(result.regionalPageHref, "/iletisim");
  }
});

test("data correction remains a guarded, separate manual operation with inverse rollback", () => {
  const forward = readFileSync("scripts/ops/category-description-seo-v2-20261209.sql", "utf8");
  const rollback = readFileSync("scripts/ops/category-description-seo-v2-20261209-rollback.sql", "utf8");
  for (const script of [forward, rollback]) {
    assert.match(script, /begin;/);
    assert.match(script, /affected <> 4/);
    assert.match(script, /c\.description = e\.old_description/);
    assert.match(script, /c\.status = 'published'/);
    assert.match(script, /raise exception/);
    assert.match(script, /commit;/);
  }
  for (const slug of ["kina-bekarliga-veda-urunleri","hediyelik-esya","cicek-buketleri-aranjmanlar","baskili-ve-diger-lateks-balonlar"]) {
    assert.ok(forward.includes("'" + slug + "'"));
    assert.ok(rollback.includes("'" + slug + "'"));
  }
});
