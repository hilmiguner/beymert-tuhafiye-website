import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync("src/lib/local-guide-content.ts", "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { localGuides, homeGuideSlugs, getLocalGuideGroups, selectLocalGuideProducts } = await import(
  "data:text/javascript;base64," + Buffer.from(js).toString("base64")
);

test("each local guide has distinct metadata and content, accurate regional scope and valid cross links", () => {
  const entries = Object.entries(localGuides);
  assert.equal(entries.length, 4);
  for (const key of ["title", "description", "heading", "intro", "tipsHeading"]) {
    assert.equal(new Set(entries.map(([, guide]) => guide[key])).size, 4);
  }
  for (const [key, guide] of entries) {
    assert.ok(guide.description.length <= 160, key);
    assert.equal(guide.tips.length, 3);
    assert.equal(new Set(guide.groupSlugs).size, guide.groupSlugs.length);
    assert.ok(guide.primarySlugs.every(slug => guide.groupSlugs.includes(slug)));
    assert.ok(guide.related.every(([path]) => path !== "/" + key && Object.hasOwn(localGuides, path.slice(1))));
    if (key.startsWith("bursa-")) assert.match(guide.intro, /Bursa merkezde ayrı bir şubesi yoktur/);
  }
  assert.equal(homeGuideSlugs.length, 4);
});

test("only published category paths and matching products are returned; ancestors and multi assignments work", () => {
  const categories = [{slug:"root"}, {slug:"child",parentSlug:"root"}, {slug:"other"}, {slug:"empty"}];
  const products = [
    {slug:"one",categorySlug:"child",images:[{src:"one.webp"}]},
    {slug:"two",categorySlug:"other",categorySlugs:["other","child"]},
    {slug:"draft-only",categorySlug:"draft"},
    {slug:"three",categorySlug:"other",images:[{src:"three.webp"}]},
  ];
  const groups = getLocalGuideGroups(["root","child","draft","other","empty","root"], categories, products);
  assert.deepEqual(groups.map(g => g.category.slug), ["root","child","other","empty"]);
  assert.deepEqual(groups[0].products.map(p => p.slug), ["one","two"]);
  assert.deepEqual(groups[1].products.map(p => p.slug), ["one","two"]);
  assert.deepEqual(groups[3].products, []);
  assert.deepEqual(selectLocalGuideProducts(groups, 3).map(p => p.slug), ["one","two","three"]);
  assert.equal(selectLocalGuideProducts(groups, 1).length, 1);
  assert.deepEqual(getLocalGuideGroups(["missing"], categories, products), []);
});
