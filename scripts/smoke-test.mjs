import process from "node:process";
import { routeFamilyCountError } from "./lib/smoke-route-count.mjs";

const production = process.argv.includes("--production");
const productionOrigin = "https://www.beymerttuhafiye.com";
const baseUrl = (
  production ? productionOrigin : process.env.SMOKE_BASE_URL?.trim() || "http://localhost:3000"
).replace(/\/+$/, "");

const timeoutMs = Number(process.env.SMOKE_TIMEOUT_MS ?? 10000);
const expectedCanonicalOrigin =
  production ? productionOrigin : process.env.SMOKE_CANONICAL_ORIGIN?.trim().replace(/\/+$/, "") || null;
const requireAdminAuth =
  process.env.SMOKE_REQUIRE_ADMIN_AUTH?.trim().toLowerCase() === "true";
const expectedPaths = (process.env.SMOKE_EXPECT_PATHS ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean)
  .map((value) => (value.startsWith("/") ? value : `/${value}`));

const expectedNap = {
  name: process.env.SMOKE_EXPECT_NAP_NAME?.trim() || "Beymert Tuhafiye",
  address:
    process.env.SMOKE_EXPECT_NAP_ADDRESS?.trim() ||
    "Hamidiye Mahallesi, Kuşlu Sokak, Semöz Apartmanı No: 2/A, Gemlik/Bursa",
  phoneDisplay:
    process.env.SMOKE_EXPECT_NAP_PHONE?.trim() || "0543 337 70 04",
  phoneE164:
    process.env.SMOKE_EXPECT_NAP_PHONE_E164?.trim() || "+905433377004",
  googlePlaceId:
    process.env.SMOKE_EXPECT_GOOGLE_PLACE_ID?.trim() ||
    "ChIJCRiIsplbyhQRRlnbtUGuCXs",
};

const forbiddenNapFragments = (
  process.env.SMOKE_FORBIDDEN_NAP_FRAGMENTS ?? "Irmak Sok|32/1C|32/C"
)
  .split("|")
  .map((value) => value.trim())
  .filter(Boolean);

const expectedOpeningHours = {
  weekdayOpens: process.env.SMOKE_EXPECT_WEEKDAY_OPENS?.trim() || "10:00",
  weekdayCloses: process.env.SMOKE_EXPECT_WEEKDAY_CLOSES?.trim() || "19:30",
  sundayOpens: process.env.SMOKE_EXPECT_SUNDAY_OPENS?.trim() || "13:00",
  sundayCloses: process.env.SMOKE_EXPECT_SUNDAY_CLOSES?.trim() || "19:30",
};

function line(message = "") {
  process.stdout.write(`${message}\n`);
}

function fail(message) {
  process.stderr.write(`ERROR: ${message}\n`);
  process.exitCode = 1;
}


function normalizeText(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchPath(pathname, { redirect = "follow" } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(`${baseUrl}${pathname}`, {
      redirect,
      signal: controller.signal,
      headers: {
        "user-agent": "Beymert-QA-Smoke-Test/2.0",
      },
    });
  } catch (error) {
    fail(
      `${pathname} -> ${error instanceof Error ? error.message : String(error)}`,
    );
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function request(pathname, expectedStatus) {
  const response = await fetchPath(pathname);

  if (!response) {
    return null;
  }

  if (expectedStatus !== undefined) {
    if (response.status !== expectedStatus) {
      fail(`${pathname} -> ${response.status}, expected ${expectedStatus}`);
    } else {
      line(`OK  ${response.status} ${pathname}`);
    }
  } else if (!response.ok) {
    fail(`${pathname} -> ${response.status}`);
  } else {
    line(`OK  ${response.status} ${pathname}`);
  }

  return response;
}

function extractSitemapEntries(xml) {
  const entries = [];

  for (const match of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
    try {
      const url = new URL(match[1]);
      entries.push({
        path: `${url.pathname}${url.search}`,
        origin: url.origin,
      });
    } catch {
      fail(`Invalid sitemap URL: ${match[1]}`);
    }
  }

  return entries;
}

function extractInternalLinks(html) {
  const paths = new Set();

  for (const match of html.matchAll(/href=["']([^"'#]+)["']/g)) {
    const href = match[1];

    if (
      href.startsWith("/") &&
      !href.startsWith("/_next/") &&
      !href.startsWith("//")
    ) {
      paths.add(href);
    }
  }

  return paths;
}

function getAttribute(tag, name) {
  const match = tag.match(
    new RegExp(String.raw`\b${name}\s*=\s*["']([^"']*)["']`, "i"),
  );
  return match?.[1] ?? null;
}

function findTag(html, tagName, predicate) {
  const expression = new RegExp(String.raw`<${tagName}\b[^>]*>`, "gi");

  for (const match of html.matchAll(expression)) {
    if (predicate(match[0])) {
      return match[0];
    }
  }

  return null;
}

function hasNoindex(html) {
  const robotsTag = findTag(
    html,
    "meta",
    (tag) => getAttribute(tag, "name")?.toLowerCase() === "robots",
  );

  return (getAttribute(robotsTag ?? "", "content") ?? "")
    .toLowerCase()
    .includes("noindex");
}

function assertPublicMetadata(html, pathname) {
  const rawTitle = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const title = rawTitle ? normalizeText(rawTitle) : null;

  if (!title) {
    fail(`${pathname}: missing or empty <title>`);
  }

  const descriptionTag = findTag(
    html,
    "meta",
    (tag) => getAttribute(tag, "name")?.toLowerCase() === "description",
  );
  const rawDescription = getAttribute(descriptionTag ?? "", "content")?.trim();
  const description = rawDescription ? normalizeText(rawDescription) : null;

  if (!description) {
    fail(`${pathname}: missing meta description`);
  }

  const canonicalTag = findTag(html, "link", (tag) =>
    (getAttribute(tag, "rel") ?? "")
      .toLowerCase()
      .split(/\s+/)
      .includes("canonical"),
  );
  const canonicalHref = getAttribute(canonicalTag ?? "", "href");

  if (!canonicalHref) {
    fail(`${pathname}: missing canonical URL`);
  } else {
    try {
      const canonical = new URL(canonicalHref, baseUrl);
      const expectedPath = new URL(pathname, baseUrl).pathname;

      if (canonical.pathname !== expectedPath) {
        fail(
          `${pathname}: canonical path ${canonical.pathname} does not match ${expectedPath}`,
        );
      }

      if (
        expectedCanonicalOrigin &&
        canonical.origin !== expectedCanonicalOrigin
      ) {
        fail(
          `${pathname}: canonical origin ${canonical.origin} does not match ${expectedCanonicalOrigin}`,
        );
      }
    } catch {
      fail(`${pathname}: invalid canonical URL ${canonicalHref}`);
    }
  }

  const ogUrlTag = findTag(
    html,
    "meta",
    (tag) => getAttribute(tag, "property")?.toLowerCase() === "og:url",
  );
  if (!getAttribute(ogUrlTag ?? "", "content")) {
    fail(`${pathname}: missing Open Graph URL`);
  }

  if (hasNoindex(html)) {
    fail(`${pathname}: public sitemap route is marked noindex`);
  }

  return { title, description };
}

function assertHeadingStructure(html, pathname) {
  const h1Count = [...html.matchAll(/<h1\b[^>]*>/gi)].length;

  if (h1Count !== 1) {
    fail(`${pathname}: expected exactly one H1, found ${h1Count}`);
  }
}

function assertStructuredDataJson(html, pathname, routePaths) {
  const nodes = [];
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(match[1]);
      nodes.push(...(Array.isArray(data?.["@graph"]) ? data["@graph"] : [data]));
    } catch {
      fail(`${pathname}: invalid JSON-LD`);
    }
  }
  const origin = expectedCanonicalOrigin ?? baseUrl;
  const stores = nodes.filter(node => node?.["@type"] === "Store");
  const websites = nodes.filter(node => node?.["@type"] === "WebSite");
  const store = stores[0];
  const expectedStreet = expectedNap.address.replace(/\s*,?\s*Gemlik\/Bursa$/i, "").replace(/\s+/g, " ").trim();
  if (stores.length !== 1 || store?.["@id"] !== origin + "#business" || store?.url !== origin
    || store?.name !== expectedNap.name || store?.telephone !== expectedNap.phoneE164
    || store?.address?.streetAddress !== expectedStreet || store?.address?.addressLocality !== "Gemlik"
    || store?.address?.addressRegion !== "Bursa" || store?.address?.addressCountry !== "TR") {
    fail(`${pathname}: structured Store identity, telephone or address mismatch`);
  }
  try {
    if (new URL(store?.hasMap).searchParams.get("query_place_id") !== expectedNap.googlePlaceId) fail(`${pathname}: Store map identity mismatch`);
  } catch {
    fail(`${pathname}: Store map URL missing or invalid`);
  }
  for (const key of ["priceRange", "aggregateRating", "review", "offers", "geo"]) {
    if (store && Object.hasOwn(store, key)) fail(`${pathname}: unverified Store field ${key}`);
  }
  if (pathname === "/") {
    const website = websites[0];
    if (websites.length !== 1 || website?.["@id"] !== origin + "#website" || website?.url !== origin
      || website?.publisher?.["@id"] !== origin + "#business" || website?.name !== expectedNap.name
      || website?.inLanguage !== "tr-TR") fail("Homepage WebSite identity mismatch");
  } else if (websites.length) fail(`${pathname}: WebSite node must be on homepage only`);
  const crumbs = nodes.filter(node => node?.["@type"] === "BreadcrumbList");
  const required = /^\/(urunler|kategoriler|konseptler)\//.test(pathname)
    || /^\/(gemlik|bursa)-(parti-malzemeleri|tuhafiye)$/.test(pathname);
  if (required && crumbs.length !== 1) fail(`${pathname}: missing or duplicate BreadcrumbList`);
  for (const crumb of crumbs) {
    const items = crumb.itemListElement;
    if (!Array.isArray(items) || items.length < 2) {
      fail(`${pathname}: invalid breadcrumb length`);
      continue;
    }
    const seen = new Set();
    for (const [index, item] of items.entries()) {
      try {
        const url = new URL(item.item);
        if (item["@type"] !== "ListItem" || item.position !== index + 1 || !item.name?.trim()
          || url.origin !== origin || !routePaths.has(url.pathname) || seen.has(url.href)) {
          fail(`${pathname}: invalid breadcrumb item ${index + 1}`);
        }
        seen.add(url.href);
      } catch { fail(`${pathname}: invalid breadcrumb URL`); }
    }
    if (new URL(items[items.length - 1].item, origin).pathname !== pathname) fail(`${pathname}: breadcrumb final path mismatch`);
  }
}

function assertNapConsistency(html, pathname) {
  const requiredValues = [
    ["canonical address", expectedNap.address],
    ["display phone", expectedNap.phoneDisplay],
    ["E.164 phone", expectedNap.phoneE164.replace("+", "")],
    ["Google Place ID", expectedNap.googlePlaceId],
  ];

  for (const [label, value] of requiredValues) {
    if (!html.includes(value)) {
      fail(`${pathname}: missing expected NAP ${label}: ${value}`);
    }
  }

  for (const fragment of forbiddenNapFragments) {
    if (html.toLocaleLowerCase("tr-TR").includes(fragment.toLocaleLowerCase("tr-TR"))) {
      fail(`${pathname}: legacy NAP fragment found: ${fragment}`);
    }
  }
}

function assertOpeningHours(html, pathname) {
  const scripts = [
    ...html.matchAll(
      /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ];

  let store = null;

  for (const match of scripts) {
    try {
      const data = JSON.parse(match[1]);
      const nodes = Array.isArray(data?.["@graph"]) ? data["@graph"] : [data];
      const candidate = nodes.find((node) => node?.["@type"] === "Store");

      if (candidate) {
        store = candidate;
        break;
      }
    } catch {
      // JSON syntax is validated separately.
    }
  }

  if (!store) {
    fail(`${pathname}: Store JSON-LD not found for opening-hours audit`);
    return;
  }

  const specs = Array.isArray(store.openingHoursSpecification)
    ? store.openingHoursSpecification
    : store.openingHoursSpecification
      ? [store.openingHoursSpecification]
      : [];

  const weekday = specs.find((spec) => {
    const days = Array.isArray(spec?.dayOfWeek)
      ? spec.dayOfWeek
      : [spec?.dayOfWeek].filter(Boolean);

    return days.includes("Monday") && days.includes("Saturday");
  });
  const sunday = specs.find((spec) => {
    const days = Array.isArray(spec?.dayOfWeek)
      ? spec.dayOfWeek
      : [spec?.dayOfWeek].filter(Boolean);

    return days.includes("Sunday");
  });

  if (
    weekday?.opens !== expectedOpeningHours.weekdayOpens ||
    weekday?.closes !== expectedOpeningHours.weekdayCloses
  ) {
    fail(
      `${pathname}: weekday opening hours mismatch; got ${weekday?.opens ?? "<missing>"}–${weekday?.closes ?? "<missing>"}`,
    );
  }

  if (
    sunday?.opens !== expectedOpeningHours.sundayOpens ||
    sunday?.closes !== expectedOpeningHours.sundayCloses
  ) {
    fail(
      `${pathname}: Sunday opening hours mismatch; got ${sunday?.opens ?? "<missing>"}–${sunday?.closes ?? "<missing>"}`,
    );
  }
}

function auditDuplicateMetadata(entries) {
  const fields = [
    ["title", "title"],
    ["description", "meta description"],
  ];

  for (const [field, label] of fields) {
    const values = new Map();

    for (const entry of entries) {
      const value = entry[field];

      if (!value) {
        continue;
      }

      const paths = values.get(value) ?? [];
      paths.push(entry.pathname);
      values.set(value, paths);
    }

    for (const [value, paths] of values) {
      if (paths.length < 2) {
        continue;
      }

      const preview =
        value.length > 110 ? `${value.slice(0, 107)}...` : value;
      fail(
        `Duplicate ${label} across ${paths.join(", ")}: "${preview}"`,
      );
    }
  }
}

function assertRouteFamily(routePaths, prefix, label, expected) {
  const count = [...routePaths].filter((path) => path.startsWith(prefix)).length;
  const error = routeFamilyCountError(count, label, expected);
  if (error) {
    fail(error);
  } else {
    line(`OK  sitemap ${label} detail routes: ${count}`);
  }
}

line(`Beymert smoke test: ${baseUrl}`);

const sitemapResponse = await request("/sitemap.xml");
if (!sitemapResponse) {
  process.exit(1);
}

const sitemapXml = await sitemapResponse.text();
const sitemapEntries = extractSitemapEntries(sitemapXml);
const routePaths = new Set(sitemapEntries.map((entry) => entry.path));

if (routePaths.size === 0) {
  fail("sitemap.xml did not contain any routes");
}

line(`Sitemap routes: ${routePaths.size}`);

for (const entry of sitemapEntries) {
  if (entry.path.startsWith("/admin") || entry.path.startsWith("/preview")) {
    fail(`Sensitive route leaked into sitemap: ${entry.path}`);
  }

  if (expectedCanonicalOrigin && entry.origin !== expectedCanonicalOrigin) {
    fail(
      `Sitemap origin ${entry.origin} does not match ${expectedCanonicalOrigin} for ${entry.path}`,
    );
  }
}

assertRouteFamily(routePaths, "/urunler/", "product");
assertRouteFamily(routePaths, "/kategoriler/", "category");
assertRouteFamily(routePaths, "/konseptler/", "concept", process.env.SMOKE_EXPECT_CONCEPT_COUNT);

for (const expectedPath of expectedPaths) {
  if (!routePaths.has(expectedPath)) {
    fail(`Expected CMS route missing from sitemap: ${expectedPath}`);
  } else {
    line(`OK  expected CMS route ${expectedPath}`);
  }
}

const discoveredLinks = new Set();
const publicMetadata = [];

for (const pathname of routePaths) {
  const response = await request(pathname);

  if (!response?.ok) {
    continue;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) {
    continue;
  }

  const html = await response.text();
  const metadata = assertPublicMetadata(html, pathname);
  assertHeadingStructure(html, pathname);
  if (pathname.startsWith("/urunler/")) {
    if (!metadata.title?.includes(" – Gemlik")) fail(`${pathname}: local product title missing`);
    if (!metadata.description || metadata.description.length > 160) fail(`${pathname}: product description exceeds 160 characters or is missing`);
    const navigation = html.match(/<nav\b[^>]*aria-label=["']Sayfa konumu["'][^>]*>[\s\S]*?<\/nav>/i)?.[0];
    if (!navigation || !navigation.includes('aria-current="page"') || !navigation.includes('href="/urunler"')) fail(`${pathname}: visible breadcrumb missing`);
    if (navigation && !navigation.includes('href="/kategoriler/')) fail(`${pathname}: no linked category in breadcrumb`);
  }
  assertStructuredDataJson(html, pathname, routePaths);
  assertNapConsistency(html, pathname);
  assertOpeningHours(html, pathname);
  publicMetadata.push({ pathname, ...metadata });

  for (const href of extractInternalLinks(html)) {
    discoveredLinks.add(href);
  }
}

auditDuplicateMetadata(publicMetadata);
line(`SEO metadata audited: ${publicMetadata.length} pages`);
line(`Internal links discovered: ${discoveredLinks.size}`);

for (const href of discoveredLinks) {
  await request(href);
}

const robotsResponse = await request("/robots.txt");
if (robotsResponse?.ok) {
  const robots = await robotsResponse.text();

  if (!/sitemap:/i.test(robots)) {
    fail("robots.txt does not declare a sitemap");
  }
  if (!/^disallow:\s*\/admin\b/im.test(robots)) {
    fail("robots.txt does not disallow /admin");
  }
  if (!/^disallow:\s*\/preview\b/im.test(robots)) {
    fail("robots.txt does not disallow /preview");
  }
}

const rootResponse = await request("/");
if (rootResponse?.ok) {
  const expectedHeaders = [
    ["x-content-type-options", "nosniff"],
    ["x-frame-options", "SAMEORIGIN"],
    ["referrer-policy", "strict-origin-when-cross-origin"],
  ];

  for (const [name, expected] of expectedHeaders) {
    const actual = rootResponse.headers.get(name);
    if (actual?.toLowerCase() !== expected.toLowerCase()) {
      fail(`Header ${name}: got ${actual ?? "<missing>"}, expected ${expected}`);
    } else {
      line(`OK  header ${name}`);
    }
  }

  const html = await rootResponse.text();
  if (!html.includes('data-local-catalogue="true"')) fail("Homepage missing catalogue guide");
  for (const path of ["/gemlik-parti-malzemeleri", "/gemlik-tuhafiye", "/bursa-parti-malzemeleri", "/bursa-tuhafiye"]) {
    if (!html.includes(`href="${path}"`)) fail(`Homepage missing local guide ${path}`);
  }
  if (!/<html\b[^>]*\blang=["']tr["']/i.test(html)) {
    fail("Root document does not declare lang=tr");
  }
  if (!/type=["']application\/ld\+json["']/i.test(html)) {
    fail("Root document does not contain JSON-LD structured data");
  }
}

const adminResponse = await fetchPath("/admin", { redirect: "manual" });
if (adminResponse) {
  if (![307, 308].includes(adminResponse.status)) {
    fail(`/admin -> ${adminResponse.status}, expected redirect`);
  } else {
    const location = adminResponse.headers.get("location");
    const redirectPath = location
      ? new URL(location, baseUrl).pathname
      : null;
    const allowedTargets = requireAdminAuth
      ? ["/admin/login"]
      : ["/admin/login", "/admin/setup"];

    if (!redirectPath || !allowedTargets.includes(redirectPath)) {
      fail(
        `/admin redirects to ${redirectPath ?? "<missing>"}, expected ${allowedTargets.join(" or ")}`,
      );
    } else {
      line(`OK  admin redirect -> ${redirectPath}`);

      const authPageResponse = await request(redirectPath);
      if (authPageResponse?.ok) {
        const authHtml = await authPageResponse.text();
        if (!hasNoindex(authHtml)) {
          fail(`${redirectPath}: admin auth page is not marked noindex`);
        } else {
          line(`OK  ${redirectPath} noindex`);
        }
      }
    }
  }
}


// Local SEO V2: direct links, exact HTTP 301, and one-hop destinations.
const localSeoPages = ["/gemlik-parti-malzemeleri","/gemlik-tuhafiye","/bursa-parti-malzemeleri","/bursa-tuhafiye"];
const legacyCategoryRedirects = {
  "/kategoriler/balonlar": "/kategoriler/balonlar-balon-aksesuarlari",
  "/kategoriler/dogum-gunu": "/kategoriler/parti-malzemeleri",
  "/kategoriler/baby-shower": "/kategoriler/bebek-dogum-urunleri",
  "/kategoriler/kina-bekarliga-veda": "/kategoriler/kina-bekarliga-veda-urunleri",
  "/kategoriler/tul-kurdele-tuhafiye": "/kategoriler/tul-cesitleri-kurdele-tuhafiye-aksesuar"
};
const unmatchedLegacyCategories = ["/kategoriler/cinsiyet-partisi", "/kategoriler/soz-nisan-dugun", "/kategoriler/kisiye-ozel-hediyelik"];
const legacyCategories = new Set([...Object.keys(legacyCategoryRedirects), ...unmatchedLegacyCategories]);
for (const oldPath of legacyCategories) {
  if (routePaths.has(oldPath)) fail(`Legacy category in sitemap: ${oldPath}`);
}
for (const localPath of localSeoPages) {
  const page = await fetchPath(localPath, { redirect: "manual" });
  if (page?.status !== 200) { fail(`Local SEO page not 200: ${localPath}`); continue; }
  const html = await page.text();
  const categoryLinks = [...new Set([...html.matchAll(/<a\b[^>]*>/gi)].map(m => getAttribute(m[0], "href")).filter(href => href?.startsWith("/kategoriler/")))];
  if (!categoryLinks.length) fail(`No category links: ${localPath}`);
  if (!html.includes('data-local-catalogue="true"')) fail(`Missing live catalogue guide: ${localPath}`);
  const productLinks = [...new Set([...html.matchAll(/<a\b[^>]*>/gi)].map(m => getAttribute(m[0], "href")).filter(href => href?.startsWith("/urunler/")))];
  if (!productLinks.length) fail(`Missing product links: ${localPath}`);
  for (const href of productLinks) if (!routePaths.has(href)) fail(`Guide product missing from sitemap: ${href}`);
  if (localPath.startsWith("/bursa-") && !html.includes("Bursa merkezde ayrı bir şubesi yoktur")) fail(`Missing Gemlik-only store disclosure: ${localPath}`);
  if (!html.includes('href="/iletisim"')) fail(`Missing contact link: ${localPath}`);
  for (const href of categoryLinks) {
    if (legacyCategories.has(href)) fail(`Legacy internal category link: ${localPath} -> ${href}`);
    if (!routePaths.has(href)) fail(`Category link missing from sitemap: ${href}`);
    const target = await fetchPath(href, { redirect: "manual" });
    if (target?.status !== 200) fail(`Category link not directly 200: ${localPath} -> ${href}`);
    else line(`OK  local SEO direct link ${localPath} -> ${href}`);
  }
}
for (const [source, destination] of Object.entries(legacyCategoryRedirects)) {
  const response = await fetchPath(source, { redirect: "manual" });
  const location = response?.headers.get("location");
  if (response?.status !== 301 || !location || new URL(location, baseUrl).href !== new URL(destination, baseUrl).href) {
    fail(`Expected exact 301: ${source} -> ${destination}`);
    continue;
  }
  const target = await fetchPath(destination, { redirect: "manual" });
  if (target?.status !== 200 || !routePaths.has(destination)) fail(`Redirect target not directly 200 and in sitemap: ${destination}`);
  else {
    assertPublicMetadata(await target.text(), destination);
    line(`OK  301 one hop ${source} -> ${destination}`);
  }
}
for (const source of unmatchedLegacyCategories) {
  const response = await fetchPath(source, { redirect: "manual" });
  if (response?.status !== 404) fail(`Unmatched legacy category must remain 404: ${source}`);
}

await request("/__qa-intentional-404__", 404);

if (process.exitCode) {
  line("");
  line("Smoke test FAILED.");
  process.exit(process.exitCode);
}

line("");
line("Smoke test PASSED.");
