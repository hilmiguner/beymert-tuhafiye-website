import Link from "next/link";

import { Container, Section } from "@/components/ui/container";
import { LocalCatalogueLinks } from "@/components/sections/local-catalogue-links";
import { getLocalGuideGroups, homeGuideSlugs } from "@/lib/local-guide-content";
import { getPublicCategories } from "@/lib/public-categories";
import { getPublicProducts } from "@/lib/public-products";

const localPages = [
  {
    href: "/gemlik-parti-malzemeleri",
    eyebrow: "Gemlik parti malzemeleri",
    title: "Balon, doğum günü ve özel gün ürünleri",
    description:
      "Folyo ve helyumlu balonlardan banner, masa ve ikram ürünlerine kadar doğum günü hazırlıklarını katalogdan keşfet.",
  },
  {
    href: "/gemlik-tuhafiye",
    eyebrow: "Gemlik tuhafiye",
    title: "Tül, kurdele ve tamamlayıcı detaylar",
    description:
      "Tül ve saten kurdele hakkında bilgi al; hediye kutusu, çanta ve paketleme kategorilerini de incele.",
  },
  {
    href: "/bursa-parti-malzemeleri",
    eyebrow: "Bursa parti malzemeleri",
    title: "Bursa genelinden parti ürünü arayanlar için Gemlik mağazası",
    description:
      "Bursa’dan gelmeden önce ürünleri karşılaştır, aradığın modeli sor ve Gemlik mağazasının gerçek konumunu gör.",
  },
  {
    href: "/bursa-tuhafiye",
    eyebrow: "Bursa tuhafiye",
    title: "Bursa’da tül ve kurdele için Gemlik’te yerel seçenek",
    description:
      "Renk ve ölçü ihtiyaçlarını belirle, paketleme seçeneklerini incele ve Bursa’nın Gemlik ilçesindeki mağazaya ulaş.",
  },
] as const;

export async function LocalSeoSection() {
  const [categories, products] = await Promise.all([getPublicCategories(), getPublicProducts()]);
  const groups = getLocalGuideGroups(homeGuideSlugs, categories, products);
  return (
    <Section className="border-y border-border bg-surface">
      <Container>
        <div className="max-w-3xl">
          <p className="bt-eyebrow text-primary">Gemlik’te mağazamız</p>
          <h2 className="bt-display bt-balance mt-3 text-4xl leading-tight font-semibold sm:text-5xl">
            Parti malzemeleri ve tuhafiye için yerel bir başlangıç noktası.
          </h2>
          <p className="mt-5 max-w-2xl leading-7 text-muted">
            Aradığın ürün grubuna doğrudan ulaş; güncel renk ve stok bilgisini
            mağazadan doğrula.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {localPages.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-card border border-border bg-background p-6 shadow-soft transition-[transform,box-shadow,border-color] hover:-translate-y-1 hover:border-primary/25 hover:shadow-lift"
            >
              <p className="bt-eyebrow text-secondary">{item.eyebrow}</p>
              <h3 className="bt-display mt-3 text-3xl font-semibold">
                {item.title}
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">
                {item.description}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary">
                Detayları gör <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
        <div className="mt-10">
          <h2 className="bt-display text-3xl font-semibold sm:text-4xl">Katalogdan doğrudan ürün gruplarına ulaş.</h2>
          <LocalCatalogueLinks groups={groups} />
        </div>
      </Container>
    </Section>
  );
}
