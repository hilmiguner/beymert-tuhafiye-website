# SEO, Accessibility & Performance

Phase 11 teknik audit ve uygulama notları.

## SEO

Eklenen altyapı:

- merkezi URL resolver
- page-level canonical URL
- Open Graph metadata
- Twitter summary metadata
- dynamic product/category/concept metadata
- `/sitemap.xml`
- `/robots.txt`
- WebSite JSON-LD
- LocalBusiness JSON-LD

Production origin öncelik sırası:

1. `NEXT_PUBLIC_SITE_URL`
2. `VERCEL_PROJECT_PRODUCTION_URL`
3. `VERCEL_URL`
4. lokal fallback: `http://localhost:3000`

Production deployment öncesi `NEXT_PUBLIC_SITE_URL` kesin domain ile ayarlanmalıdır.

### Structured data durumu

İşletme sahibi doğrulaması sonrası Store JSON-LD içinde:

- canonical tam adres
- doğrulanmış telefon
- işletme adı
- Facebook
- Gemlik / Bursa locality
- doğrulanmış Google Place ID tabanlı harita yönlendirmesi
- owner-verified çalışma saatleri

kullanılır.

Owner-verified çalışma saatleri:

- Pazartesi–Cumartesi: 10:00–19:30
- Pazar: 13:00–19:30

Google Business Profile'da Pazar kapanışını 19:30 yapmak için düzeltme 2 Ekim 2026'da gönderildi; Google onayı beklenirken site ve structured data owner-verified 19:30 değerini kullanır.

`openingHoursSpecification` iki ayrı kayıtla Pazartesi–Cumartesi ve Pazar saatlerini temsil eder. Gerçek katalog doğrulanana kadar Product schema eklenmez.

## Accessibility

### Keyboard

- skip link: "Ana içeriğe geç"
- bütün route main alanları `#main-content`
- mobile menu kapalıyken `inert`
- aktif nav linkinde `aria-current="page"`
- mobile menu Escape ile kapanır
- gallery lightbox açıldığında focus modal içine taşınır
- Tab / Shift+Tab modal içinde döner
- Escape modalı kapatır
- ArrowLeft / ArrowRight galeri navigasyonu yapar
- modal kapanınca focus açan elemana geri döner

### Focus

Global `:focus-visible` ring korunur.

Skip link yalnız klavye ile odaklandığında görünür.

### Contrast

Temel token kontrolü:

- foreground / background: yüksek kontrast
- muted / background: AA metin kontrastı
- secondary / white: AA
- eski primary `#D13F73` / white yaklaşık 4.50:1 sınırının hemen altındaydı
- primary `#D03D72` olarak güncellendi; white ile yaklaşık 4.57:1

Görsel değişim marka hissini koruyacak kadar küçüktür.

### Reduced motion

Kontrol edilen animasyon katmanları:

- Hero / GSAP
- Scroll Story / ScrollTrigger
- Gallery / Motion
- Product filtering / Motion
- CSS hover/transitions

`prefers-reduced-motion: reduce` durumunda uzun timeline/scrub kapalıdır ve Product Catalog Motion süreleri sıfırlanır.

## Images

Gerçek fotoğraf pipeline'ı Phase 10'da hazırlanmıştır:

- Next/Image
- responsive `sizes`
- lazy loading varsayılanı
- typed alt text
- width / height metadata
- placeholder fallback

Mevcut CSS artwork'ler bitmap request oluşturmaz.

## Bundle / runtime

Runtime dependency auditinde Lenis'in repository içinde kullanılmadığı doğrulandı ve dependency kaldırıldı.

GSAP:
- Hero
- Scroll Story

Motion:
- Product filter
- Gallery

gibi gerçekten interaktif client katmanlarda kalır.

Static content route'ları server/static rendering kullanmaya devam eder.

## Security / best practices headers

Next config:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: strict-origin-when-cross-origin`
- kamera / mikrofon / geolocation permissions kapalı
- `poweredByHeader: false`
- compression açık
- Next/Image AVIF + WebP formatları

## Phase 12'ye kalan ölçümler

Gerçek production domain ve gerçek fotoğraflar olmadan aşağıdaki skorları final kabul etmiyoruz:

- Lighthouse Performance
- Lighthouse Accessibility
- Lighthouse Best Practices
- Lighthouse SEO
- LCP
- CLS
- INP
- gerçek cihaz Safari/iOS
- gerçek cihaz Chrome/Android

Hedefler:

- Performance: 90+
- Accessibility: 95+
- Best Practices: 95+
- SEO: 95+


## Local SEO production audit — 2026-09-30

Production üzerinde doğrulananlar:

- `/gemlik-parti-malzemeleri`: 200, canonical `https://www.beymerttuhafiye.com/gemlik-parti-malzemeleri`, `index, follow`, tek H1.
- `/gemlik-tuhafiye`: 200, canonical `https://www.beymerttuhafiye.com/gemlik-tuhafiye`, `index, follow`, tek H1.
- `/bursa-parti-malzemeleri`: 200, canonical `https://www.beymerttuhafiye.com/bursa-parti-malzemeleri`, `index, follow`, tek H1.
- `/bursa-tuhafiye`: 200, canonical `https://www.beymerttuhafiye.com/bursa-tuhafiye`, `index, follow`, tek H1.
- Kritik kategori örnekleri `/kategoriler/balonlar` ve `/kategoriler/tul-kurdele-tuhafiye`: 200, doğru canonical, `index, follow`, tek H1.
- `robots.txt`: public crawl açık, `/admin` ve `/preview` disallow, sitemap canonical host üzerinde.
- `sitemap.xml`: Gemlik/Bursa local landing page'leri ve dinamik kategori/konsept/ürün route'ları canonical `www` host ile listeleniyor.

NAP audit durumu — 1 Ekim 2026:

- Site canonical adresi: `Hamidiye Mahallesi, Kuşlu Sokak, Semöz Apartmanı No: 2/A, Gemlik/Bursa`.
- Google Business Profile: adres doğru fiziksel mağazayı/pini gösteriyor; telefon ve website doğru. Google adres metnini kendi harita veri modeline göre normalize edebilir.
- Yandex Business / Maps: hatalı `Irmak Sok. No:32/1C` kaydı "Edit" ile düzeltildi. Public kart `Hamidiye Mahallesi Kuşlu Sokak No: 2 Gemlik Bursa` gösteriyor; Yandex `2/A` kabul etmediği için `No: 2` platform normalizasyonu korunuyor.
- Telefon: `+90 543 337 70 04` site, Google ve Yandex tarafında tutarlı.
- Website: `https://www.beymerttuhafiye.com` Google ve Yandex tarafında doğru.
- Google/Yandex işletme adları planlanan tabela değişikliğine kadar bilinçli olarak mevcut haliyle bırakıldı; final Name standardizasyonu tabela değişikliğinde tek seferde yapılacak.
- Production public sayfalar canonical adres, telefon ve doğrulanmış Google Place ID açısından kontrol edildi; eski `Irmak Sok` / `32/1C` metni render edilmiyor.
- Smoke test canonical adres, telefon, Place ID ve legacy adres kalıntılarını otomatik denetler.


## Search Console baseline — 2026-09-30

Property:

- `sc-domain:beymerttuhafiye.com`
- Search Console settled data through: 2026-09-27
- Son 28 gün: 0 clicks, 0 impressions, 0 CTR.
- Search Console performance datası henüz organik görünürlük üretmediği için average position anlamlı bir baseline vermiyor.

Ana hedef sorguların başlangıç durumu:

| Query | Impressions | Clicks | CTR | Position |
| --- | ---: | ---: | ---: | ---: |
| Gemlik Tuhafiye | 0 | 0 | 0% | — |
| Gemlik Parti Malzemeleri | 0 | 0 | 0% | — |
| Bursa Tuhafiye | 0 | 0 | 0% | — |
| Bursa Parti Malzemeleri | 0 | 0 | 0% | — |

URL Inspection:

- `https://www.beymerttuhafiye.com/` — PASS, Submitted and indexed, Googlebot Smartphone crawl successful; son crawl 2026-09-29.
- `/gemlik-parti-malzemeleri` — PASS, Submitted and indexed; sitemap referansı üzerinden keşfedilmiş; son crawl 2026-09-29.
- `/gemlik-tuhafiye` — PASS, Submitted and indexed; sitemap referansı üzerinden keşfedilmiş; son crawl 2026-09-27.
- `/bursa-parti-malzemeleri` — URL is unknown to Google; henüz crawl edilmemiş.
- `/bursa-tuhafiye` — URL is unknown to Google; henüz crawl edilmemiş.
- `/kategoriler/balonlar` — URL is unknown to Google; henüz crawl edilmemiş.

Sitemap durumu:

- `https://www.beymerttuhafiye.com/sitemap.xml` mevcut ve Search Console'a kayıtlı.
- Search Console sitemap özeti son raporda eski/stale bir `indexed: 0` değeri gösterirken URL Inspection üç önemli URL'nin gerçekten indexed olduğunu doğruluyor; indeks kararı için URL Inspection daha güncel referans olarak kullanılmalı.
- Canlı sitemap production üzerinde Gemlik/Bursa landing page'leri dahil 45 URL döndürüyor.
- Sitemap'i programatik olarak yeniden gönderme denemesi GSC bağlantısındaki read-only OAuth scope nedeniyle reddedildi. Yeniden submit gerekirse GSC Wizard hesabında full Search Console access açılmalı veya Search Console arayüzünden manuel yapılmalı.

Ölçüm yorumu:

Bu baseline bir sıralama düşüşünü değil, yeni domain/site için henüz arama görünürlüğü oluşmadığını gösterir. İlk anlamlı SEO karşılaştırması impressions oluşmaya başladıktan sonra yapılacaktır.


### Indexing tracker ve keyword cluster

2026-09-30 itibarıyla GSC Wizard Indexing Tracker aktif edildi.

Takip edilen 8 kritik URL:

- Ana sayfa
- Gemlik Parti Malzemeleri
- Gemlik Tuhafiye
- Bursa Parti Malzemeleri
- Bursa Tuhafiye
- Balonlar kategorisi
- Doğum Günü kategorisi
- Tül · Kurdele · Tuhafiye kategorisi

İlk tracker snapshot:

- Total: 8
- Indexed: 3
- Not indexed: 5
- Pending: 0
- Errors: 0
- Warnings: 0

Indexed:

- Ana sayfa
- `/gemlik-parti-malzemeleri`
- `/gemlik-tuhafiye`

Not indexed / henüz Google tarafından yeterince işlenmemiş:

- `/bursa-parti-malzemeleri` — URL is unknown to Google
- `/bursa-tuhafiye` — URL is unknown to Google
- `/kategoriler/balonlar` — URL is unknown to Google
- `/kategoriler/dogum-gunu` — URL is unknown to Google
- `/kategoriler/tul-kurdele-tuhafiye` — Discovered - currently not indexed

Ayrıca `Beymert Local SEO Targets` topic cluster'ı oluşturuldu. Cluster; dört ana ticari sorgunun yanında Gemlik balon, helyumlu balon, doğum günü, baby shower, cinsiyet partisi, söz-nişan, tül, kurdele ve hediyelik sorgularını içeriyor.


## November 2026 – CMS Image Optimization Quota

Original CMS PNG/JPEG photos continue to use Next/Image until explicitly migrated.
New CMS uploads are pre-encoded as 640/1200/2000px WebP assets and served
via a custom Next/Image loader directly from the immutable Supabase CDN paths.
The image component keeps alt text, responsive sizes/srcSet, lazy loading,
priority and object fit; the Vercel Image Optimization endpoint is not invoked
for these new CMS images. The full audit, migration limitations and rollout
procedure are documented in [IMAGE_OPTIMIZATION.md](IMAGE_OPTIMIZATION.md).

## 20 Kasım 2026 — Katalog veri aktarımı ve mobil HTML denetimi

- PR #49 sonrasında production `/urunler` sayfası HTTP 200 dönüyor, yaklaşık **732 KiB HTML** ve 51 `img` öğesi sunuyor (ölçüm: Vercel HTML response metin uzunluğu; transfer/sıkıştırılmış byte değildir).
- Ürün kartları yalnızca başlık, kısa açıklama, kategori etiketi, ilk görsel, ilk dört renk, featured/newArrival bilgilerini kullanır. Kategori filtresi ayrıca `categorySlug` ve `categorySlugs` bilgilerine ihtiyaç duyar.
- Daha önce bu listeye tüm `Product` nesnesi geçiriliyordu: ek görseller, uzun açıklamalar, her renk varyantının medyası, WhatsApp metinleri, seri verileri ve diğer yalnızca detay sayfasına özgü alanlar istemciye serileştirilebiliyordu.
- `toProductCardData` ile `/urunler` yalnızca kartın kullandığı alanları gönderir; kapak seçimi, renk sırası, kategori filtreleri ve bütün ürün detay URL'leri korunur. Detay sayfalarının `getPublicProducts` akışı değiştirilmedi.
- Regresyon testi gereksiz alanların kart nesnesine sızmamasını, tek kapak görseli ve dört renk limitini, filtre alanlarını doğrular. GitHub Quality Gate `pnpm qa:catalog` koşar.
- PR #50 Preview karşılaştırması: production `/urunler` HTML **749.242 karakter**, Preview **337.520 karakter** (yaklaşık **%55 azalma**). Karşılaştırmada iki ortamda da 51 görselin kaynak URL'leri ve alt metinleri **aynı sırada**, 54 ürün bağlantısı da **aynı sırada** kaldı; viewport etiketi eşleşti. Bunlar HTML metin uzunluğudur, sıkıştırılmış ağ transferi veya Lighthouse puanı değildir.
- Bu denetim responsive viewport/HTML/görsel URL incelemesidir; gerçek Chrome Lighthouse veya fiziksel telefon performans skoru değildir. Kategori filtre alanları ve mevcut filtreleme kodu korundu; dokunmatik cihazda kategori geçişlerinin elle kontrolü hâlâ gereklidir.
- Vercel Web Analytics etkin değildir; Image Cache Writes değeri authenticated Observability API üzerinden doğrulanamadı. Kota tasarrufu yüzdesi iddia edilmez; doğru kaynak Vercel Usage → Image Optimization'dır.


## 9 Aralık 2026 — SEO V2 / kategori içerikleri

- Base: bd8f008 (PR #55). 25 published CMS slugs reviewed; 2 drafts excluded. All 25 now receive distinct local metadata and category-specific guidance; unknown future categories keep a generic fallback.
- Four CMS description corrections prepared in `scripts/ops/category-description-seo-v2-20261209.sql` (three legacy category descriptions and one typography/content correction). The inverse rollback is `scripts/ops/category-description-seo-v2-20261209-rollback.sql`. Both are manual, transactional, exact-match operations requiring separate explicit live-data approval. A mismatch aborts all changes; no category status, slug, product relationship or media field is altered. Do not run during build or CI.
- Read-only preflight matched all four original descriptions. Current catalogue check: six published categories have no directly assigned published products (baby, gift, henna, confetti, cake decorations, party accessories); flower category has a gift presentation basket. No automatic inventory or association changes, no noindex decision based only on catalogue count. Empty catalogue copy and WhatsApp consultation remain.
- No new price, stock, review, or rating assertions. SEO mapping uses CMS category names and existing descriptions, not GSC traffic data. GSC data unavailable in previous audit; no search performance claim.
- Quality Gate includes `pnpm qa:seo`. After PR approval and production deployment, apply the separately approved CMS data correction, read back all four rows, and verify the rendered category descriptions and metadata. Keep the December 20 Vercel usage check separate.


## 11 Aralık 2026 — SEO V2 / ürün sayfaları

- Base e1a7913 (#56). Read-only CMS review: 70 published products, no empty or duplicate normalized short/long descriptions, 20 short descriptions over 160 characters, one under 60. 697 distinct linked media assets, all with non-empty alt text; 460 repeated within-product alt relations, 298 with captions; 11 slug-style alt texts. Three products have no attached photo: hediye-sunum-sepeti, kina-gecesi-aksesuar-seti, saten-kurdele.
- Product metadata now uses localized title, concise <=160-character description (reviewed summaries for 20 long sources; exact source match required), and actual cover URL for social sharing if available. CMS descriptions remain unchanged. Future edits automatically bypass old overrides. Limit is an internal editorial target, not a Google ranking rule.
- Existing media captions can replace generic/repeated alt text on the public adapter; no visual details inferred, no storage transformations or database writes. Retain specific existing alt text and honest generic alt where no distinct caption exists. Individual photo accuracy still requires visual review. Cover/variant IDs, order and URLs preserved.
- Visible breadcrumbs use deepest assigned public category with stable ties; ancestor/category links align with BreadcrumbList. No changes to product assignments or publication state.
- Product rich results require review, aggregateRating or offers (Google Search Central product-snippet docs). Catalogue does not have verified offers/reviews; no Product or Offer rich-result markup is introduced, and existing BreadcrumbList/Store/WebSite preserved. No claim of rich-result eligibility or indexation.
- QA: qa:seo includes product regressions; smoke checks title, description and visible category breadcrumbs. Preview and production should validate all published product pages and sitemap separately. No GSC traffic claims. No image quota changes or extra CI.


## 11 Aralık 2026 — SEO V2 / yerel sayfalar ve ana sayfa

- Base 245827b (#57). Four existing local landing URLs retained, with distinct Gemlik shopping guidance vs Bursa visit planning. Both Bursa pages explicitly identify the sole Gemlik store. No new location, fabricated price, stock, rating or service claim. Address, phone, hours and directions remain CMS-driven.
- New public-catalogue links use current published categories, their descendants and multi-category product assignments; omit missing/draft slugs, do not invent inventory, and use text-only links for examples. Empty published categories point to the category and contact advice, not fake products. Product-card sections remain capped at four; selection is diversified and deduplicated. Packaging is shown as a complementary, separate category alongside notions.
- Homepage brand-oriented metadata, current catalogue copy and direct category/product links; approved hero artwork and WhatsApp CTA unchanged. No extra images added to text guide, no change to loader, CMS writes or product assignments.
- qa:seo and smoke cover local-guide distinctness, regional disclosure, sitemap links, published filtering and fallback data. Real Search Console query data not available; keyword cannibalization and organic traffic outcomes remain unmeasured. No new URLs or redirects.


## 11 Aralık 2026 — SEO V2 / işletme kimliği

- Base 38982ef (#58). Live CMS address readback and rendered pages disagree with owner-verified address (2026-09-28/10-01): CMS Irmak sokak No: 32/C versus Kuşlu Sokak, Semöz Apartmanı No: 2/A. CMS row last updated 2026-11-03 23:11:01 UTC; cause not established. Separate guarded SQL in scripts/ops/store-address-seo-v2-20261211.sql is not a migration and must not be executed without explicit owner approval. No silent fallback override of CMS address. Recheck current address with operator before restoring; no external listing changes.
- Store JSON-LD uses primary phone normalized to E.164 (not WhatsApp), strips duplicated city/region from street address, validates recognized hours and HTTPS social URLs, omits redundant alternateName and unverified priceRange. WebSite appears on homepage only and links same stable Store identity; all detail/local BreadcrumbList paths are checked. No guessed postal code, geo, logo, rating, offer or price range. Google LocalBusiness and site-name docs: https://developers.google.com/search/docs/appearance/structured-data/local-business and https://developers.google.com/search/docs/appearance/site-names.
- CI starts without production CMS credentials, so fixture-based PASS alone is not live NAP acceptance. New pnpm qa:live runs the existing smoke against fixed production canonical origin with semantic Store/WebSite/Breadcrumb checks and owner-verified NAP defaults. Run after authorized production address correction; until then live NAP is BLOCKED. No index/rich-result claim without Search Console/Rich Results validation.


## 11 Aralık 2026 — SEO V2 / final teknik denetim

- Production a1967bc: sitemap 106 unique routes (11 static, 25 category, 70 product); exact CMS published dynamic route set 95/95; 13 draft product/category/concept slugs excluded. All 106 live HTML pages individually inspected: HTTP 200, nonempty title/description, self-canonical, single H1, no noindex, corrected NAP in visible HTML and Store, and all discovered root-relative anchor targets in sitemap. 95 detail pages have canonical ordered breadcrumb paths. No source/data edits during crawl.
- 10 draft concepts and zero published; gallery has one draft and zero published. Four categories have zero linked published products; three product records still have no real photos. Keep draft records private; editorial review and actual media needed rather than publishing placeholders. Do not infer inventory from catalogue status.
- Fixed false failure in qa:live when operator verifies intentionally zero published concepts: SMOKE_EXPECT_CONCEPT_COUNT accepts an exact integer, not an unconditional skip. Default CI requirements remain unchanged. Added regression tests. Separate final live-script run requires the operator to supply current CMS count.
- GSC Wizard returned payment_required (expired trial). Actual traffic, indexing, CTR, position, cannibalization and field CWV not verified. Request exports from free Search Console: last 3 months Performance, Pages/indexing, Sitemaps and Core Web Vitals. External directory address discrepancies remain; no external writes. No image optimization or Vercel usage re-audit.
