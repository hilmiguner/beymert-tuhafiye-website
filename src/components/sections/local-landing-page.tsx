import Link from "next/link";

import { ProductCard } from "@/components/products/product-card";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-json-ld";
import { LocalCatalogueLinks } from "@/components/sections/local-catalogue-links";
import { ButtonLink } from "@/components/ui/button";
import { Container, Section } from "@/components/ui/container";
import { getLocalGuideGroups, localGuides, selectLocalGuideProducts, type LocalGuideKey } from "@/lib/local-guide-content";
import { getPublicCategories } from "@/lib/public-categories";
import { getPublicProducts } from "@/lib/public-products";
import { directionsHref, getStoreSettings, phoneHref, whatsappHref } from "@/lib/store-settings";

export async function LocalLandingPage({ guideKey }: { guideKey: LocalGuideKey }) {
  const guide = localGuides[guideKey];
  const [settings, categories, products] = await Promise.all([
    getStoreSettings(),
    getPublicCategories(),
    getPublicProducts(),
  ]);
  const groups = getLocalGuideGroups(guide.groupSlugs, categories, products);
  const primary = getLocalGuideGroups(guide.primarySlugs, categories, products)[0]?.category;
  const featuredProducts = selectLocalGuideProducts(getLocalGuideGroups(guide.productGroups, categories, products));
  const whatsappUrl = whatsappHref(settings, `Merhaba, ${guide.name} sayfanızdaki ürünler hakkında güncel bilgi almak istiyorum.`);
  return (
    <main id="main-content" tabIndex={-1}>
      <BreadcrumbJsonLd items={[{ name: "Ana Sayfa", path: "/" }, { name: guide.name, path: `/${guideKey}` }]} />
      <Section className="bt-brand-glow border-b border-border">
        <Container>
          <p className="bt-eyebrow text-primary">{guide.eyebrow}</p>
          <h1 className="bt-display bt-balance mt-4 max-w-5xl text-5xl leading-[0.95] font-semibold sm:text-6xl lg:text-7xl">
            {guide.heading}
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-7 text-muted sm:text-lg">{guide.intro}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={primary ? `/kategoriler/${primary.slug}` : "/urunler"}>İlgili Ürünleri İncele</ButtonLink>
            <ButtonLink href={whatsappUrl} target="_blank" rel="noreferrer" variant="outline">WhatsApp’tan Sor</ButtonLink>
          </div>
        </Container>
      </Section>
      <Section>
        <Container>
          <p className="bt-eyebrow text-secondary">Beymert kataloğu</p>
          <h2 className="bt-display mt-3 max-w-3xl text-4xl font-semibold sm:text-5xl">{guide.guideHeading}</h2>
          <p className="mt-5 max-w-3xl leading-7 text-muted">{guide.guideIntro}</p>
          <LocalCatalogueLinks groups={groups} />
        </Container>
      </Section>
      <Section className="border-y border-border bg-surface-muted/35">
        <Container>
          <p className="bt-eyebrow text-primary">Alışveriş rehberi</p>
          <h2 className="bt-display mt-3 text-4xl font-semibold sm:text-5xl">{guide.tipsHeading}</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {guide.tips.map(([title, description]) => (
              <article key={title} className="rounded-card border border-border bg-surface p-6 shadow-soft">
                <h3 className="bt-display text-3xl font-semibold">{title}</h3>
                <p className="mt-4 text-sm leading-7 text-muted sm:text-base">{description}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-4 text-sm font-extrabold text-primary">
            {guide.related.map(([href, label]) => (
              <Link key={href} href={href} className="hover:underline">{label} →</Link>
            ))}
          </div>
        </Container>
      </Section>
      {featuredProducts.length > 0 ? (
        <Section>
          <Container>
            <p className="bt-eyebrow text-secondary">Yayındaki ürünler</p>
            <h2 className="bt-display mt-3 text-4xl font-semibold sm:text-5xl">Katalogdan seçmeler.</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => <ProductCard key={product.slug} product={product} />)}
            </div>
            <Link href="/urunler" className="mt-6 inline-block text-sm font-extrabold text-primary hover:underline">Tüm ürünleri incele →</Link>
          </Container>
        </Section>
      ) : null}
      <Section className="border-t border-border bg-surface">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="bt-eyebrow text-primary">Gemlik mağazası ve yol tarifi</p>
              <h2 className="bt-display mt-3 text-3xl font-semibold sm:text-4xl">{settings.shortName} · {settings.locationLabel}</h2>
              <p className="mt-4 max-w-2xl leading-7 text-muted">{settings.address}. {guide.visit}</p>
              <dl className="mt-4 space-y-2 text-sm text-muted">
                <div><dt className="inline font-bold">{settings.openingHours.weekdayLabel}: </dt><dd className="inline">{settings.openingHours.weekdayHours}</dd></div>
                <div><dt className="inline font-bold">{settings.openingHours.sundayLabel}: </dt><dd className="inline">{settings.openingHours.sundayHours}</dd></div>
              </dl>
              <Link href="/iletisim" className="mt-4 inline-block text-sm font-extrabold text-primary hover:underline">Mağaza iletişim bilgileri →</Link>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <ButtonLink href={directionsHref(settings)} target="_blank" rel="noreferrer">Yol Tarifi</ButtonLink>
              <ButtonLink href={phoneHref(settings)} variant="outline">Mağazayı Ara</ButtonLink>
              <ButtonLink href={whatsappUrl} target="_blank" rel="noreferrer" variant="outline">WhatsApp</ButtonLink>
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
