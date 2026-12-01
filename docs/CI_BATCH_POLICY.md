# Toplu geliştirme ve CI kotası politikası

**Karar tarihi: 1 Aralık 2026.** Kullanıcının açık talebi: GitHub Free Actions dakikalarını korumak için toplu güncellemeler tek entegrasyon PR'ında, tek Quality Gate çalışmasıyla doğrulanır.

## Uygulama

1. Yeni sohbet veya geliştirme öncesinde `AGENTS.md`, bu dosya, `docs/PROJECT_PLAN.md` ve `docs/QA_DEPLOYMENT.md` okunur; main SHA, açık PR'lar, Actions ve son release kontrol edilir.
2. Birbiriyle ilişkili değişiklikler için güncel main'den tek batch branch açılır (ör. `release/batch-YYYY-MM-DD`). Ayrı feature branch'ler gerekirse draft PR olarak hazırlanabilir. Ara push/commit ve taslak PR açılışlarında **[skip ci]** kullanılır; CI çalıştırılmadıysa PASS sayılmaz.
3. Kod, test ve dokümantasyon birlikte toplanır. Çakışmalar, güncel main ve daha önce yerine geçen PR'lar kontrol edilir; eski kod geri taşınmaz. Yerelde mümkün olan lint, typecheck, regression ve build kontrolleri yapılır.
4. Tüm değişiklikler hazır olduğunda bir entegrasyon PR'ı açılır veya mevcut batch PR'ının son HEAD'i tek bir normal (skip etiketsiz) commit ile güncellenir. Bu işlem yalnız bir Quality Gate başlatır. PR açılışı ile son commit push'u iki ayrı CI tetiklemeyecek şekilde sıralanır; gerekiyorsa önce branch hazırlanıp sonra PR açılır. Varsayılan pull_request opened/synchronize/reopened olayları yeterlidir; ready_for_review ayrıca CI tetiklemez. Ara değişiklikler için ayrı CI başlatılmaz.
5. Aynı HEAD ve güncel main tabanına ait Quality Gate tamamlanmadan merge yapılmaz. Lint, typecheck, qa:images, qa:catalog, qa:hero, production build ve HTTP smoke korunur. Başarısız sonuçta hata giderilir; yeniden CI gerektiğinde operatöre bildirilir, gereksiz retry yapılmaz. Son HEAD veya main değişirse önceki PASS yeterli değildir.
6. Merge yalnız kullanıcı onayıyla; doğrudan main push yapılmaz. Quality Gate artık main push'unda ikinci kez otomatik çalışmaz; PR kontrolü korunur, gerektiğinde manuel workflow_dispatch vardır. GitHub branch protection ayarlarının değiştirildiği varsayılmaz.
7. Vercel preview/build ve Supabase kotaları Actions dakikalarından ayrıdır. Gereksiz Vercel deployment azaltılır; production deploy sonrası HTTP ve işlevsel smoke kontrolü yapılır. Canlı veri değiştiren işlemler ayrı açık onay gerektirir.
8. Entegrasyon PR'ına alınan önceki PR'lar, değişiklik kapsamı ve SHA eşleşmesi doğrulandıktan sonra superseded olarak kapatılır; branch'ler ve geçmiş korunur.

## 1 Aralık 2026 entegrasyonu

- #51: ana sayfa metni, dört SVG ürün kartı, kart arka planı, pembe WhatsApp CTA marka ikonu, hero testleri.
- #52: legacy CMS CDN koruması, sessiz PNG fallback engeli, görsel testleri, doğrulanmış yedek/Storage temizliği ve 110 WebP dönüşümü operasyon kanıtları.
- #17: Eylül'deki eski monolitik Supabase PR'ı; kapsamı #18–#25 ile main'e ayrı ayrı taşınmış. Güncel public adapters mevcut, eski branch 191 commit geride ve 42 commit ileride. Yeniden entegre edilmez.
- 565/565 CMS medya optimize, 0 legacy, 0 eksik master/türev; 387,29 MiB Storage. Geçmiş Vercel Usage birimleri kod değişikliğiyle silinmez.
- Bu batch için CI sonucu ve merge durumu GitHub PR/Actions kayıtlarından kontrol edilir; önceden PASS varsayılmaz.
