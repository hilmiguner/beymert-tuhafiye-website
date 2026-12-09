# CMS Görsel Optimizasyonu ve Vercel Kota Yönetimi

## Kapsam

Bu çalışma Beymert web sitesinin Vercel Hobby **Image Optimization / Image
Cache Writes** tüketimini, sayfa hızını ve SEO'yu koruyarak azaltır.

- Branch: `feat/cms-preoptimized-images-cdn`
- Production ve mevcut Supabase verileri değişmeden PR üzerinden doğrulanır.
- Bu PR'da **veritabanı migrasyonu yoktur**; yeni dosya adlandırma sözleşmesi
  bütün gerekli bilgiyi içerir.
- Mevcut görseller kendiliğinden değiştirilmez; geçmiş içerik geçişi yalnız
  admin panelindeki açık işlemle yapılır.

## İnceleme sonuçları (20 Kasım 2026)

GitHub `main` commit: `22816b14cec3d4baf35d7d884b98fc34c22dcbb1`.

Supabase `cms-media` envanteri:

- Toplam dosya: **447**
- Toplam boyut: **703 MB**
- PNG: **429**
- JPEG: **18**
- WebP/AVIF: **0**
- 1 MB üzerindeki dosya: **424**
- Ortalama dosya boyutu: yaklaşık **1,6 MB**
- Dosyalar `cms-media` public bucket'ında kalıcı UUID yollarıyla saklanır.

Gözlenen yüklemeler (Europe/Istanbul tarihi):

- 13 Kasım: 22 dosya, 39,6 MB
- 19 Kasım: 69 dosya, 113,0 MB
- 20 Kasım: 53 dosya, 100,8 MB (inceleme anına kadar)

Bunlar **Storage yüklemeleridir**; Vercel'in dönüşüm veya önbellek yazma
sayıları değildir. Vercel Usage grafiğindeki günlerle örtüşür, fakat
bot/crawler yoğunluğu veya aynı görüntünün farklı boyutlarda tekrar istenmesi
hakkında kesin günlük istek dökümü değildir.

Mevcut `next/image` akışı:

1. `src/lib/public-products.ts`, `public-concepts.ts`, `public-gallery.ts`
   → `getPublicUrl(storage_path)`.
2. `ContentImageView` → `next/image` varsayılan Vercel loader.
3. Kart, detay, galeri ve lightbox farklı `sizes` ister; Next kendi ekran
   genişliği kümelerinden bir `srcSet` üretir.
4. `next.config.ts`: hem `image/avif` hem `image/webp` açık.
5. `next/image` uzak medya isteklerini `/_next/image?url=…&w=…&q=…`
   yoluna yönlendirir; cache MISS/STALE yeni dönüşüm ve cache write yaratabilir.

Cache write, Vercel'in yayımladığı modele göre **8 KB birimleriyle**
ölçülür. Farklı fotoğraflar ve farklı boyut/format varyantları ayrı önbellek
kayıtları üretebilir. Kullanıcının bildirdiği 76.445 birim
76.445 ayrı görsel ya da istek değildir.

## Seçilen mimari

### Yeni fotoğraf yükleme

CMS ürün, konsept ve galeri yüklemesi; geçerli JPEG, PNG, WebP ve AVIF
dosyalarını kabul etmeye devam eder (8 MB sınırı korunur).

Destekleyen tarayıcılarda yükleme öncesi Canvas + `createImageBitmap` ile
üç WebP çıktı üretilir:

| Dosya | Uzun kenar | Kalite (WebP) | Kullanım |
| --- | ---: | ---: | --- |
| `<uuid>.cmsopt-640.webp` | 640 px | 0,84 | Küçük kartlar/mobil |
| `<uuid>.cmsopt-1200.webp` | 1200 px | 0,89 | Orta boy ekranlar |
| `<uuid>.cmsopt.webp` | 2000 px | 0,94 | Büyük ekran, kapak, zoom |

- Görselin orijinal en-boy oranı ve saydamlığı korunur.
- Küçük kaynaklar büyütülmez.
- `media_assets.storage_path` yalnız son/master dosyayı işaret eder.
- `width/height` master ölçüleri olarak saklanır.
- Tüm dosyalar benzersiz, immutable yollar ve `cacheControl=31536000` ile
  Supabase Storage'da tutulur.
- Encodera sahip olmayan tarayıcılar orijinal fotoğrafı yüklemeye devam eder;
  bu görseller şimdilik eski `next/image` yolunu kullanır.
- Bir varyant yüklenemezse kısmi dosyalar temizlenir; fotoğraf DB kaydı
  oluşturulmaz.

### Müşteri tarafı

`ContentImageView`, yalnızca `*.cmsopt.webp` CMS görüntülerinde Next
`Image` için özel bir loader kullanır.

Bu loader width bilgisine göre **önceden hazırlanmış Supabase CDN adresini**
döndürür; `/_next/image` URL'si oluşturmaz. Böylece yeni CMS görselleri
için Vercel Image Transformations / Cache Writes oluşmaz.

Next/Image'ın `alt`, `sizes`, responsive `srcSet`, lazy-loading,
priority, `object-contain` ve `object-cover` davranışları korunur. Kart ve
galeri görsel sunumu değişmez.

Eski PNG/JPEG URL'leri Next/Image'ın eski varsayılan loader'ında kalır;
**eski kaynaklar migrate edilene dek kotayı kullanabilir**. Böylece mevcut
1–3 MB'lık dosyaları hiç sıkıştırmadan doğrudan sunup sayfa hızını bozmayız.

### Eski görselleri migrate etme (yalnızca açık admin işlemiyle)

Admin `/admin/gorsel-optimizasyonu` ekranı bir defada en fazla **10** eski
fotoğrafı optimize eder:

1. Orijinali Supabase CDN'den okur.
2. Üç WebP çıktı oluşturur ve Storage'a yükler.
3. Yalnız başarılı yüklemelerden sonra `media_assets.storage_path`,
   `mime_type`, `width`, `height` günceller.
4. Ürün, renk-seri, konsept ve galeri ilişkilerine dokunmaz.
5. Eski orijinal dosyayı **silmez**; gerektiğinde rollback kaynağıdır.

**Önemli:** Geçişte orijinaller ve türevler birlikte saklanacağından Supabase
Storage kullanımını izlemek gerekir. Şu an 703 MB kullanılan bucket'a bütün
fotoğrafları tek seferde çoğaltmak ücretsiz plan kotasını zorlayabilir.
Önce birkaç deneme dosyasıyla toplam ek boyut doğrulanmalı; ancak ardından
kademeli geçiş yapılmalıdır. Eski dosyaları toplu silme bu PR'ın kapsamı
dışındadır.

### Silme ve geri alma

Ürün, konsept ve galeri silme/rollback işlemleri artık `*.cmsopt.webp`
master ve iki türevini birlikte temizler. Eski fotoğraflar için önceki tek
dosyalı davranış devam eder.

## Sürdürülebilir kota değerlendirmesi

Yeni fotoğraflar ve optimize edilip migrate edilen eski fotoğraflar Vercel
Image Optimization servisini kullanmaz. Bu içerikler için Vercel Image Cache
Writes beklenen tüketim **sıfırdır**. Ancak eski PNG/JPEG kayıtları,
Next/Image kullanan diğer statik varlıklar ve Supabase CDN egress/depolama
harcamaları ayrı izlenmelidir.

- "100.000 cache writes" limitinin tamamen ortadan kalkması değil, bağımlılığın
  azalması hedefleniyor.
- Supabase CDN kullanımı, görselleri sunan bant genişliğini Supabase'e
  kaydırır; Supabase Storage/egress kullanımını da düzenli kontrol et.
- Vercel Hobby planı ticari siteler için uygun olmayabilir. Üretim sitesinin
  plan uygunluğu Vercel Fair Use ile ayrıca değerlendirilmelidir.
- 13/19 Kasım kaynaklı günlük istekleri ölçmek için Vercel Usage /
  Observability'de özellikle `/_next/image`, cache misses, width ve
  region bazında kayıtları incelemek gerekir. Hobby geçmiş log saklama süresi
  kısadır; bu PR, geçmiş trafik nedenlerini kesin sayılarla doğrulamaz.

## Doğrulama / Test planı

- `pnpm lint`
- `pnpm typecheck`
- `pnpm qa:images` (custom loader URL/width ve güvenli temizlik testi)
- `pnpm build`
- `pnpm qa:smoke`
- Preview'da ürün kartları, detay/kapak, renk filtreleri, lightbox, konsept
  ve galeri görsellerini kontrol et.
- Admin testinde 1 yeni ürün ve 1 fotoğrafla WebP yüklemeyi ve fotoğraf silme
  davranışını doğrula; **mevcut production verisini test amacıyla değiştirme**.
- Deployment'ın CDN fotoğraf URL'lerinde `/_next/image` yerine
  Supabase `/storage/v1/object/public/cms-media/...cmsopt*.webp` gördüğünü
  doğrula.
- Değişikliği ve üretim yayını **yalnız kullanıcı onayıyla** yap.

## Kaynaklar

- Vercel: https://vercel.com/docs/image-optimization/limits-and-pricing
- Vercel: https://vercel.com/docs/image-optimization/managing-image-optimization-costs
- Next.js: https://nextjs.org/docs/app/api-reference/components/image
- Supabase: https://supabase.com/docs/guides/storage/serving/image-transformations
- Supabase: https://supabase.com/docs/guides/storage/cdn/smart-cdn

## 20 Kasım 2026 — Geçiş sonrası production denetimi

- PR #47 üzerinden yeni CMS CDN mimarisi production'a alındı.
- 447 medya kaydının tamamı optimize WebP master yoluna geçti; Supabase Storage'da 447 master, 447 küçük (640), 447 orta (1200) WebP ve 447 eski orijinal bulunmaktadır (toplam 1.788 nesne).
- PR #48 ile özel `next/image` loader'ı Client Component içinde tutuldu; bu değişiklik ana sayfa ve ürün detayı HTTP 500 hatasını giderdi. Production sayfaları 8/8 HTTP 200 olarak doğrulandı.
- Ek taramada ana sayfanın Scroll Story bölümündeki dört ayrı, depoda değil repoda tutulan 960×720 WebP'nin hâlâ `/_next/image` kullandığı belirlendi. Dosya boyutları 10.946, 8.880, 11.058, 12.327 bayt (toplam **43.211 bayt**).
- Bu dört zaten küçük ve optimize edilmiş statik görselin hem mobil hem desktop görünümünde `unoptimized` ile doğrudan `/media/scroll-story/*.webp` yolundan sunulması planlandı. Kod testi bu dört dosyanın her birini **20 KiB** altında tutar ve iki `<Image>` kullanımının da `unoptimized` olmasını doğrular.
- `unoptimized` ayarı site genelinde **açılmamalıdır**: CMS görselleri hâlen `ContentImageView` üzerinden Supabase'in üç önceden hazırlanmış responsive CDN varyantını kullanır.
- Bu ek düzeltmenin beklenen faydası dört statik sahne dosyasına bağlı Vercel image transformations/cache writes tüketiminin önlenmesidir. Trafik ve Vercel kullanım geçmişinden tasarruf miktarı henüz ölçülmemiştir.
- Orijinaller geri dönüş güvenliği için korunmuştur; otomatik veya toplu silme yapılmaz. Supabase depolama ve egress kullanımı ayrıca takip edilir.


## 30 Kasım 2026 — Kalan 110 legacy CMS görseli ve kota uyarısı

- Vercel Hobby **Image Optimization Cache Writes** 115.402 / 100.000 birime ulaştı; **Image Transformations** 3.658 / 5.000. Kullanım ekranı 31 Ekim–30 Kasım aralığını kapsıyor. Bunlar *ISR/Durable Cache Writes* değildir.
- Üretim HTML denetimi: `/` sayfasında **1**, `/urunler` sayfasında **5**, incelenen ürün/kategori sayfasında **1** görsel hâlâ `/_next/image` kaynağı oluşturuyordu. Bunlar eski PNG kaynaklardı; bazıları sayfalar arasında tekrar ediyordu.
- Supabase **salt okunur** denetiminde `public.media_assets`: **455** `*.cmsopt.webp`, **110** diğer kaynak; 110 kaynak 22–25 Kasım arasında kaydedildi. Storage toplam boyutları **213,7 MiB**. Orijinal dosyalar yerinde; silme, migration ya da DB güncellemesi yapılmadı.
- Halen desteklenmeyen tarayıcı/Canvas/WebP hatalarında `uploadCmsPhoto` orijinal görsel yüklemeye izin verir. Bu uyumluluk yolu yeni PNG dosyalarının oluşmasına yol açabilir.
- **Geçici önlem:** `isLegacyCmsImageUrl` ile yalnız HTTPS public `cms-media` görüntülerinin preoptimize olmayanları tanımlanır. `ContentImageView`, bu görsellerde `unoptimized` kullanarak Vercel `/_next/image` yerine doğrudan Supabase orijinal URL'sini yükler. Preoptimize `*.cmsopt.webp` görseller 640/1200/orijinal responsive CDN loader kullanmaya devam eder. Diğer medya kaynakları ve layout davranışı değiştirilmez.
- **Ödünleşim:** 110 eski dosyanın toplamı 213,7 MiB, ortalaması 1,94 MiB. Doğrudan PNG gönderimi geçici olarak ağ trafiğini ve LCP'yi artırabilir. **Kalıcı çözüm**, admin panelinde bunları parti parti WebP'ye optimize edip medya kayıtlarına geçirmek ve yeni yükleme uyumluluk yolunu incelemektir; bunu production'da açık operatör onayı ve geri dönüş planı olmadan yapmayın.
- Bu değişiklik geçmiş kullanım birimlerini silmez; 30 günlük kullanım penceresi zamanla güncellendikçe değer değişir. 27 Kasım sıçramasının kesin kaynak kırılımı mevcut kayıtlardan doğrulanmamıştır.
- **1 Aralık politikası:** Taslak PR; `[skip ci]` ile Actions tetiklenmez. 1 Aralık'ta diğer bekleyen değişikliklerle birlikte tek CI doğrulaması ve açık merge onayı. Preview HTML'de katalog ve ürün detaylarında hiçbir `/_next/image` URL'si kalmadığını ayrıca kontrol edin.


## 30 Kasım — orijinal görsellerin yedekleme kapısı

- Salt okunur envanter: 447 eski, media_assets tarafından doğrudan referanslanmayan orijinal, 737.647.552 bayt (703,48 MiB). 443 ürün, 3 konsept, 1 galeri. Tüm boyut ve MD5 biçimli ETag değerleri mevcut. 455 optimize master için 640/1200/master nesne sayımı eksiksiz; her eski dosyanın birebir eşleşmesi henüz doğrulanmış değildir.
- `scripts/ops/backup-beymert-originals-20261130.mjs` Node.js 22+ bağımlılıksız, sabit 447 yol/boyut/ETag içeren read-only araçtır. Public Supabase URL'lerine GET; Vercel Image Optimization, API anahtarı, DB/Storage yazma/silme yoktur.
- Varsayılan hedef Documents/Beymert-Backup/cms-originals-20261130. İndirilen her dosya boyut ve kaynak ETag/MD5 ile doğrulanır, SHA-256 listesi backup-manifest.json'a kaydedilir. Mevcut dosya doğrulanır; çakışmada üzerine yazılmaz. Hata durumunda işlem durur, yeniden çalıştırma güvenli devam eder.
- Çalıştırma: `node scripts/ops/backup-beymert-originals-20261130.mjs` ardından `node scripts/ops/backup-beymert-originals-20261130.mjs --verify-only`. İkinci kopyayı ayrı diske veya OneDrive'a kopyala; `--dir <path> --verify-only` ile doğrula. Yedek PASS, tek başına silme yetkisi değildir. İki doğrulanmış kopya, canlı referanslar, WebP bütünlüğü ve açık kullanıcı silme onayı ayrı kapılardır.
- Gerçek yerel yedek henüz operatör tarafından oluşturulmamıştır. DB/Storage üzerinde değişiklik yok. [skip ci]; 1 Aralık planı korunur.


## 30 Kasım — ilk yerel yedek kanıtı

Operatörün paylaştığı Node.js çıktısına göre indirme ve ayrı çevrimdışı doğrulama tamamlandı:

- BACKUP_FILES=447; BACKUP_BYTES=737647552
- SOURCE_ETAG_MD5_MATCH=PASS; SHA256_RECORDED=PASS; SHA256_VERIFICATION=PASS
- Her iki çalıştırmada MANIFEST_SHA256=e7530399ad3ccc13be64c3ff64ec75f81d04ed75d8f3202057dee74d449248f2
- REMOTE_WRITES=0; REMOTE_DELETES=0; BACKUP_STATUS=PASS

Kanıt operatör çıktısından alınmıştır; ikinci bağımsız kopya henüz doğrulanmadı. OneDrive veya ayrı fiziksel diske kopyalama, çevrimdışı hash doğrulaması ve bulut kullanılıyorsa senkronizasyonun tamamlanması bekleniyor. Canlı referanslar ve WebP bütünlüğü yeniden kontrol edilmeden, ayrıca kullanıcı açıkça silmeye onay vermeden hiçbir Storage nesnesi silinmez. CI/merge ertelenmiş durumdadır.


## 30 Kasım — ikinci yerel yedek kanıtı

Operatör Robocopy ile OneDrive yerel klasörüne 448 dosyayı (447 görsel ve manifest) kopyaladı; FAILED=0, Mismatch=0. Offline doğrulama: BACKUP_FILES=447, BACKUP_BYTES=737647552, SOURCE_ETAG_MD5_MATCH=PASS, SHA256_VERIFICATION=PASS, SECOND_BACKUP_STATUS=PASS. MANIFEST_SHA256=e7530399ad3ccc13be64c3ff64ec75f81d04ed75d8f3202057dee74d449248f2 ilk kopyayla eşleşti. OneDrive bulut senkronizasyonu henüz bağımsız olarak teyit edilmedi. Silme yetkisi verilmedi; Storage değişikliği yok. CI/merge ertelendi.


## 30 Kasım — OneDrive senkronizasyonu ve silme öncesi denetim

- Operatör OneDrive bulut senkronizasyonunun tamamlandığını bildirdi. İki yerel kopyanın doğrulaması daha önce PASS; bulut tamamlanma bilgisi operatör beyanıdır.
- Sabit yedek manifestindeki 447 nesnenin tamamı Storage'da mevcut; boyut/ETag farkı 0, güncel media_assets doğrudan referansı 0, toplam 737647552 bayt. 565 mevcut medya kaydı (455 optimize, 110 legacy); eksik master 0, eksik türev 0.
- Public şemadaki metin/JSON içeren 10 tablonun satır içeriklerinde 447 dosya adının hiçbiri bulunmadı. Main üzerindeki 4 statik içerik ve 5 public veri kaynağı dosyasında da bu adlara eşleşme yok. Harici linkler veya geçmiş dağıtımlar tamamen taranmış değildir.
- Aynı klasörde en yakın media_assets.created_at üzerinden 447 eski orijinalin 447 farklı optimize kayıtla eşleştiği görüldü; 444 fark <=1 saniye, tamamı <=10 saniye, maksimum 6,219 saniye. Bu güçlü tarihsel eşleşme kanıtı olup piksel eşitliği değildir.
- Beklenen fiziksel Storage azalması 737647552 bayt (~703,48 MiB); yaklaşık 348,06 MiB kalır (başka değişiklik olmazsa). Faturalandırılan dönem ortalaması aynı anda düşmeyebilir.
- **Silme yetkisi henüz verilmedi.** Yalnız doğrulanmış sabit manifestteki 447 orijinal hedeflenebilir; 110 aktif legacy ve 1365 optimize nesne korunur. Storage API ile küçük partiler, işlem öncesi referans kontrolü ve işlem sonrası yeniden sayım; SQL ile storage.objects silmek yasaktır. Hata olursa durdur, yerel yedekten geri yükleme mümkün. CI/merge yok.


## 30 Kasım — onaylı Storage temizliği operatör aracı

Kullanıcı yalnızca yedeklenmiş 447 orijinalin silinmesini açıkça onayladı. Supabase MCP doğrudan Storage remove yeteneği sunmadığından işlem yerelde mevcut CMS admin oturumuyla resmi Storage API üzerinden gerçekleştirilir; SQL DELETE kullanılmaz. `scripts/ops/remove-backed-up-originals-20261130.mjs` varsayılan dry-run, açık `--execute` silme modu. İki yedeğin sabit manifest SHA256 ve her dosyanın MD5/SHA256 kontrolü; CMS admin üyeliği; 565 aktif kayıt ID/path fingerprint; 1475 korunacak nesne path/size/ETag fingerprint; 447 hedef path/size/ETag karşılaştırması; 25'lik partiler ve son tam envanter kontrolü. Herhangi bir farklılıkta durur, otomatik retry yoktur. İşlem sırasında CMS düzenlemeleri yapılmamalıdır. Üretim silme henüz gerçekleşmedi. API anahtarı yalnız publishable; yerel kullanıcı parolası/tokene GitHub veya sohbet üzerinden erişilmez. Beklenen 1475 dosya, 364975299 bayt; korunan kayıtlar değişmez. CI yok.


## 30 Kasım — onaylı Storage temizliği

Operatör 447 yedeklenmiş orijinalin silinmesini açıkça onayladı. Supabase MCP doğrudan Storage remove aracı sunmuyor; SQL metadata silme yapılmayacak. `scripts/ops/cleanup-beymert-originals-20261130.mjs` mevcut CMS admin hesabı ve public client key ile Storage API kullanır. Varsayılan dry-run; iki manifest hash ve offline yedek doğrulaması, aktif 565 medya kaydı, 455 optimize master ve türevleri, 447 orijinal boyut/ETag doğrulaması; `--execute` ile en fazla 10 nesnelik partiler, her parti öncesi referans ve nesne kontrolü, sonrası listeden yokluk doğrulaması. Kısmi hata halinde otomatik yeniden silme yok. Parola yalnız operatörün lokal işlem ortamında, GitHub/loglara yazılmaz. Henüz silme yapılmadı; CI/merge yok.


## 30 Kasım — Storage temizliği tamamlandı

- Operatör onaylı Storage API temizleme aracını çalıştırdı. DRY_RUN_PASS, BOTH_BACKUPS=PASS, PROTECTED_MEDIA=PASS, PREFLIGHT=PASS; 447/447 silme doğrulandı, PROTECTED_MEDIA_AFTER=PASS, CLEANUP_STATUS=PASS.
- Bağımsız salt okunur Supabase sorguları: sabit manifest 447, originals_remaining=0, active_references=0; cms-media 1475 nesne, 364975299 bayt (348,07 MiB), 1365 optimize WebP nesnesi. 565 medya kaydı (455 optimize master, 110 legacy), missing_current=0, missing_derivative=0. Tam 737647552 bayt fiziksel Storage azalması. İki yedek kalıcı olarak korunacak.
- Faturalandırılan dönem ortalaması henüz kontrol edilmedi. Sonraki adım: mevcut 110 legacy medya kaydını admin optimizasyon ekranıyla 10'arlı partilerde WebP'ye dönüştürmek; ilk parti sonrası DB/Storage denetimi. Orijinal dosyalar yeni dönüşüm sırasında silinmez; ayrı yedek ve onay süreci gerekir. Yeni yüklemelerde sessiz legacy fallback önleme hâlâ bekliyor. CI/merge yok.


## 30 Kasım — ilk 10 legacy görsel dönüşümü

- Operatör ilk 10 görseli admin optimizasyon ekranında başarıyla dönüştürdü. Salt okunur Supabase denetimi: 565 medya kaydı, 465 optimize, 100 legacy, missing_current=0, missing_derivative=0. Storage 1505 nesne, 368661923 bayt (351,58 MiB), 1395 optimize nesne. Önceki duruma göre 30 yeni WebP nesnesi ve 3686624 bayt ek kullanım.
- Kalan 100 legacy görsel için 10'ar gruplar halinde dönüşüme devam edilebilir; eşzamanlı işlem veya orijinal silme yok. Dönüşüm bitiminde 565 optimize medya ve 0 legacy, eksik master/türev olmaması ve Storage sayımı doğrulanacak. CI/merge yapılmadı.


## 30 Kasım — 110 legacy dönüşümü tamamlandı, yükleme koruması

- Admin ekranı 110 tamamlandı, 0 eski kayıt. Bağımsız Supabase sorgusu: 565/565 optimize, 0 legacy, eksik master/türev 0; 1805 nesne, 1695 WebP nesne, 406102351 bayt (387,29 MiB). 110 orijinal rollback için korunuyor. Yeni silme yapılmadı.
- CMS ortak uploadCmsPhoto akışında sessiz orijinal fallback kaldırıldı. Tarayıcı API/decoder/encoder hatası veya boyut sınırı durumunda açıklayıcı hata, Storage upload başlamadan durur; başarılı durumda üç WebP sürümü ve mevcut kısmi upload temizliği korunur. Alternatif tarayıcı olarak güncel Chrome/Edge önerilir. Yeni davranış tarayıcı uyumluluğunu daraltabilir; gerçek admin testleri yayın öncesinde gerekli. Regresyon testi eklendi; CI 1 Aralık öncesinde yok.


## 9 Aralık 2026 — CMS kategori kapakları

Mevcut categories.cover_media_id FK ve admin/anon RLS politikaları kullanılır; migration yok. Admin kategoriyi kaydettikten sonra düzenleme ekranındaki ayrı kapak bölümünden JPEG/PNG/WebP/AVIF (8 MB) yükler, önizler, yeni görsele alt metin verir veya kapağı kaldırır. Ortak uploadCmsPhoto ile categories/<id>/ altında üç WebP nesnesi; public category adapter FK join ve ContentImageView CDN loader kullanır. Ana sayfa, kategori listesi ve detayda mevcut CategoryArtwork fallback korunur; alt kategori detay kartı yalnız kapak varsa görsel alır. Eski kapaklar ve belirsiz hata sonrası yeni yüklemeler otomatik silinmez; gerektiğinde ayrı denetimli Storage temizliği. Compare-and-set ile eski sekme değişiklikleri engellenir. Üretim verisi bu geliştirmede değiştirilmedi. qa:images kapsamına mapping, CDN, CAS, fallback kontrolleri eklendi; gerçek admin tarayıcı testi yayın sonrası yapılmalı.
