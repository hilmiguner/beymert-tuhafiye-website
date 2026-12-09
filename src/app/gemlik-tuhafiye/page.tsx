import type { Metadata } from "next";
import Link from "next/link";

import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-json-ld";
import { ProductCard } from "@/components/products/product-card";
import { ButtonLink } from "@/components/ui/button";
import { Container, Section } from "@/components/ui/container";
import { getPublicProductsByCategory } from "@/lib/public-products";
import { buildPageMetadata } from "@/lib/seo";
import {
  directionsHref,
  getStoreSettings,
  whatsappHref,
} from "@/lib/store-settings";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Gemlik Tuhafiye | Tül, Kurdele & Süsleme",
    description:
      "Gemlik tuhafiye ürünleri için tül, saten kurdele, süsleme ve özel gün hazırlıklarında kullanılan tamamlayıcı ürünleri Beymert’te keşfedin.",
    path: "/gemlik-tuhafiye",
  });
}

export default async function GemlikNotionsPage() {
  const [settings, products] = await Promise.all([
    getStoreSettings(),
    getPublicProductsByCategory("tul-cesitleri-kurdele-tuhafiye-aksesuar"),
  ]);

  return (
    <main id="main-content" tabIndex={-1}>
      <BreadcrumbJsonLd
        items={[
          { name: "Ana Sayfa", path: "/" },
          { name: "Gemlik Tuhafiye", path: "/gemlik-tuhafiye" },
        ]}
      />

      <Section className="bt-brand-glow border-b border-border">
        <Container>
          <p className="bt-eyebrow text-primary">Gemlik · Bursa</p>
          <h1 className="bt-display bt-balance mt-4 max-w-5xl text-5xl leading-[0.95] font-semibold sm:text-6xl lg:text-7xl">
            Gemlik tuhafiye: tül, kurdele ve özel gün detayları.
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-7 text-muted sm:text-lg">
            Gemlik’te tül, saten kurdele ve kutlama hazırlıklarında kullanılan
            tamamlayıcı tuhafiye ürünlerini arıyorsan, {settings.shortName}’te
            renk ve kullanım amacına göre seçenekleri inceleyebilirsin.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/kategoriler/tul-cesitleri-kurdele-tuhafiye-aksesuar">
              Tuhafiye Kategorisini İncele
            </ButtonLink>
            <ButtonLink
              href={whatsappHref(
                settings,
                "Merhaba, Gemlik tuhafiye ürünleri; tül ve kurdele seçenekleri hakkında bilgi almak istiyorum.",
              )}
              target="_blank"
              rel="noreferrer"
              variant="outline"
            >
              Renk ve Stok Sor
            </ButtonLink>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              [
                "Tül seçenekleri",
                "Süsleme, paketleme ve özel gün hazırlıklarında kullanılabilecek tül seçeneklerini renk ihtiyacına göre değerlendirebilirsin.",
              ],
              [
                "Saten kurdele",
                "Hediye sunumu, masa detayları ve dekoratif uygulamalar için farklı tonlardaki kurdele seçeneklerini sorabilirsin.",
              ],
              [
                "Özel gün tamamlayıcıları",
                "Parti ve organizasyon hazırlıklarında tuhafiye ürünlerini balon, hediyelik ve dekor ürünleriyle birlikte planlayabilirsin.",
              ],
            ].map(([title, description]) => (
              <article
                key={title}
                className="rounded-card border border-border bg-surface p-6 shadow-soft"
              >
                <h2 className="bt-display text-3xl font-semibold">{title}</h2>
                <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="border-y border-border bg-surface">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="bt-eyebrow text-secondary">Gemlik’te tuhafiye</p>
              <h2 className="bt-display mt-3 text-4xl font-semibold sm:text-5xl">
                Aradığın rengi mağazadan doğrula.
              </h2>
            </div>
            <div className="space-y-4 leading-7 text-muted">
              <p>
                Tül ve kurdele gibi ürünlerde renk tonu ekrandan ekrana
                değişebilir. Bu nedenle özellikle belirli bir konsept veya
                hazırlık için alışveriş yapıyorsan mağazada ürünü görerek seçim
                yapmak daha sağlıklı olabilir.
              </p>
              <p>
                Belirli bir renk arıyorsan gelmeden önce WhatsApp üzerinden
                sorabilirsin. Böylece güncel stok bilgisine göre mağaza
                ziyaretini planlayabilirsin.
              </p>
            </div>
          </div>
        </Container>
      </Section>


      <Section>
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <p className="bt-eyebrow text-primary">Tül ve kurdele seçimi</p>
              <h2 className="bt-display mt-3 text-4xl font-semibold sm:text-5xl">
                Kullanım amacına göre doğru ürünü seç.
              </h2>
            </div>
            <div className="space-y-4 leading-7 text-muted">
              <p>
                Tül ve kurdele seçerken yalnızca renge değil, hazırlığın türüne
                ve kullanılacağı alana da bakmak gerekir. Hediye paketleme,
                masa süslemesi, nişan-söz hazırlığı veya doğum günü dekoru için
                ihtiyaç duyulan genişlik, doku ve miktar değişebilir.
              </p>
              <p>
                Gemlik’te belirli bir renk tonu arıyorsan ürünün mağazada
                görülmesi özellikle faydalıdır. Ekran renkleri ile gerçek ürün
                tonu arasında fark olabileceği için, konseptine yakın tonları
                yan yana karşılaştırarak seçim yapabilirsin.
              </p>
              <p>
                Tül ve kurdeleyi balon, hediyelik veya masa dekoruyla birlikte
                planlıyorsan{" "}
                <Link
                  href="/gemlik-parti-malzemeleri"
                  className="font-extrabold text-primary hover:text-primary-hover"
                >
                  Gemlik parti malzemeleri
                </Link>{" "}
                sayfasından tamamlayıcı ürün gruplarını da inceleyebilirsin.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <Section className="border-y border-border bg-surface-muted/35">
        <Container>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              [
                "Hediye ve paketleme",
                "Kurdele ve tül; hediye kutusu, paketleme ve sunum detaylarında renk bütünlüğü oluşturmak için kullanılabilir.",
              ],
              [
                "Söz, nişan ve düğün",
                "Masa, tepsi, hediyelik ve küçük dekor detaylarında konsepte uygun tonlarla tamamlayıcı bir görünüm sağlanabilir.",
              ],
              [
                "Doğum günü ve kutlama",
                "Balon ve masa ürünlerinin yanında tül ve kurdele kullanarak aynı renk ailesinde daha bütünlüklü bir hazırlık yapılabilir.",
              ],
            ].map(([title, description]) => (
              <article
                key={title}
                className="rounded-card border border-border bg-surface p-6 shadow-soft"
              >
                <h2 className="bt-display text-3xl font-semibold">{title}</h2>
                <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
                  {description}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-8">
            <Link
              href="/kategoriler/tul-cesitleri-kurdele-tuhafiye-aksesuar"
              className="text-sm font-extrabold text-primary hover:text-primary-hover"
            >
              Tül, kurdele ve tuhafiye kategorisini incele →
            </Link>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <p className="bt-eyebrow text-secondary">Tamamlayıcı kullanım alanları</p>
              <h2 className="bt-display mt-3 text-4xl font-semibold sm:text-5xl">
                Tül ve kurdeleyi kutlamanın diğer parçalarıyla eşleştir.
              </h2>
              <p className="mt-5 leading-7 text-muted">
                Tuhafiye ürünleri çoğu zaman tek başına değil, hediye,
                süsleme veya özel gün hazırlığının tamamlayıcı parçası olarak
                kullanılır. İhtiyacına göre ilgili ürün gruplarını birlikte
                inceleyebilirsin.
              </p>
            </div>
            <div className="space-y-4 leading-7 text-muted">
              <p>
                Söz ve nişan hazırlığında tül ve kurdeleleri masa, tepsi,
                hediyelik ve dekor detaylarıyla eşleştirmek için{" "}
                <Link
                  href="/kategoriler/hediyelik-esya"
                  className="font-extrabold text-primary hover:text-primary-hover"
                >
                  hediyelik eşya seçeneklerini
                </Link>{" "}
                inceleyebilirsin.
              </p>
              <p>
                Doğum günü süslemesinde renk bütünlüğü kurmak istiyorsan{" "}
                <Link
                  href="/kategoriler/parti-malzemeleri"
                  className="font-extrabold text-primary hover:text-primary-hover"
                >
                  doğum günü ürünleri
                </Link>{" "}
                ve{" "}
                <Link
                  href="/kategoriler/balonlar-balon-aksesuarlari"
                  className="font-extrabold text-primary hover:text-primary-hover"
                >
                  balon seçenekleri
                </Link>{" "}
                ile birlikte değerlendirebilirsin.
              </p>
              <p>
                Bursa genelinden tuhafiye ürünü arıyorsan mağazanın gerçek
                konumu ve ürün kapsamı için{" "}
                <Link
                  href="/bursa-tuhafiye"
                  className="font-extrabold text-primary hover:text-primary-hover"
                >
                  Bursa tuhafiye
                </Link>{" "}
                sayfasını da inceleyebilirsin.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {products.length > 0 ? (
        <Section>
          <Container>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="bt-eyebrow text-primary">Tuhafiye ürünleri</p>
                <h2 className="bt-display mt-3 text-4xl font-semibold sm:text-5xl">
                  Yayındaki ürünlere göz at.
                </h2>
              </div>
              <Link
                href="/kategoriler/tul-cesitleri-kurdele-tuhafiye-aksesuar"
                className="hidden text-sm font-extrabold text-primary sm:block"
              >
                Kategoriye git →
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.slice(0, 4).map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      <Section className="border-t border-border bg-surface-muted/35">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="bt-eyebrow text-primary">Mağaza bilgisi</p>
              <h2 className="bt-display mt-3 text-3xl font-semibold sm:text-4xl">
                {settings.shortName} · {settings.locationLabel}
              </h2>
              <p className="mt-4 max-w-2xl leading-7 text-muted">
                {settings.address}. Mağazaya gelmeden önce aradığın renk veya
                ürün grubunu WhatsApp’tan sorabilirsin.
              </p>
            </div>
            <ButtonLink
              href={directionsHref(settings)}
              target="_blank"
              rel="noreferrer"
              variant="outline"
            >
              Yol Tarifi
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </main>
  );
}
