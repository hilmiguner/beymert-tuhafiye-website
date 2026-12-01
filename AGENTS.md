# Beymert Tuhafiye — geliştirme kuralları

Her yeni geliştirme öncesinde [docs/CI_BATCH_POLICY.md](docs/CI_BATCH_POLICY.md), [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md), [docs/QA_DEPLOYMENT.md](docs/QA_DEPLOYMENT.md) ve ilgili teknik dokümanları oku; main, PR ve Actions durumunu kontrol et.

- Toplu güncellemeler: tek batch PR, ara commit/draft PR için [skip ci], son hazır HEAD için tek Quality Gate.
- CI başarısı olmadan ve kullanıcı açık merge onayı vermeden main'e merge etme; doğrudan main push yok. Main push CI tekrarı yok; manuel CI ancak gerektiğinde.
- CI çalıştırılmadıysa PASS deme; aynı SHA ve güncel base doğrula. Kaynak PR'ların kapsamını koru, superseded PR'ları notla kapat.
- Supabase production veri yazma/silme ayrı onay gerektirir. Yedek ve preflight olmadan medya silme yok. Eski ops araçları tamamlanmış tarihsel işlem içindir; yeniden çalıştırma yok.
- Vercel Hobby/Actions/Supabase limitlerini ayrı takip et; testleri atlama ve gereksiz deploy oluşturma.
