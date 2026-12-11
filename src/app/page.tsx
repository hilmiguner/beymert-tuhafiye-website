import type { Metadata } from "next";
import { WebsiteStructuredData } from "@/components/seo/structured-data";
import { AnimatedShowcaseSection } from "@/components/sections/animated-showcase-section";
import { CategoriesSection } from "@/components/sections/categories-section";
import { ConceptsSection } from "@/components/sections/concepts-section";
import { FeaturedProductsSection } from "@/components/sections/featured-products-section";
import { GalleryPreviewSection } from "@/components/sections/gallery-preview-section";
import { HomepageStoreSection } from "@/components/sections/homepage-store-section";
import { HeroSection } from "@/components/sections/hero-section";
import { TrustSection } from "@/components/sections/trust-section";
import { LocalSeoSection } from "@/components/sections/local-seo-section";
import { FinalCtaSection } from "@/components/sections/final-cta-section";
import { buildPageMetadata } from "@/lib/seo";
import { getStoreSettings, whatsappHref } from "@/lib/store-settings";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();

  return buildPageMetadata({
    title: `${settings.shortName} | Gemlik Balon, Parti ve Hediyelik`,
    description:
      "Gemlik’te Beymert Tuhafiye’nin balon, parti süsleri, hediye kutuları, tül ve kurdele kataloğunu keşfet. Mağaza bilgileri ve WhatsApp iletişimi.",
    path: "/",
    absoluteTitle: true,
  });
}

export default async function Home() {
  const settings = await getStoreSettings();
  const whatsappUrl = whatsappHref(settings);
  return (
    <main id="main-content" tabIndex={-1}>
      <WebsiteStructuredData settings={settings} />
      <HeroSection
        shortName={settings.shortName}
        whatsappUrl={whatsappUrl}
      />
      <CategoriesSection />
      <ConceptsSection />
      <FeaturedProductsSection />
      <AnimatedShowcaseSection />
      <GalleryPreviewSection />
      <LocalSeoSection />
      <TrustSection />
      <HomepageStoreSection />
      <FinalCtaSection />
    </main>
  );
}
