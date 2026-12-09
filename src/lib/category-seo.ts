import type { Category } from "@/types/category";

type CategorySeoContent = {
  title: string;
  description: string;
  localHeading: string;
  localDescription: string;
  localPageHref: string;
  localPageLabel: string;
  regionalPageHref: string;
  regionalPageLabel: string;
};

const categorySeoBySlug: Record<string, Omit<CategorySeoContent, "description"> & { description: string }> = {
  "balonlar-balon-aksesuarlari": {
    title: "Gemlik Balon & Helyumlu Balon",
    description:
      "Gemlik’te helyumlu, folyo, krom ve tematik balon seçeneklerini Beymert’te keşfedin; güncel renk ve stok bilgisini mağazadan doğrulayın.",
    localHeading: "Gemlik’te balon seçimini kutlamanın temasına göre yap.",
    localDescription:
      "Rakam, folyo, lateks veya krom balon seçerken etkinliğin türü, renk paleti ve kullanım alanı birlikte düşünülmelidir. Güncel seçenekleri katalogdan inceleyip mağazadan stok doğrulaması yapabilirsin.",
    localPageHref: "/gemlik-parti-malzemeleri",
    localPageLabel: "Gemlik parti malzemeleri rehberine git",
    regionalPageHref: "/bursa-parti-malzemeleri",
    regionalPageLabel: "Bursa parti malzemeleri sayfasını incele",
  },
  "parti-malzemeleri": {
    title: "Gemlik Parti & Doğum Günü Malzemeleri",
    description:
      "Gemlik’te doğum günü malzemeleri, masa dekoru, mum, tematik süs ve parti aksesuarlarını Beymert’te keşfedin.",
    localHeading: "Gemlik’te doğum günü hazırlığını tek tema etrafında toparla.",
    localDescription:
      "Doğum günü hazırlığında masa detayları, balonlar, mumlar ve tematik aksesuarların aynı renk veya tema dili içinde seçilmesi daha bütünlüklü bir görünüm sağlar.",
    localPageHref: "/gemlik-parti-malzemeleri",
    localPageLabel: "Gemlik parti malzemeleri sayfasına git",
    regionalPageHref: "/bursa-parti-malzemeleri",
    regionalPageLabel: "Bursa parti malzemeleri sayfasını incele",
  },
  "bebek-dogum-urunleri": {
    title: "Gemlik Bebek & Baby Shower Ürünleri",
    description:
      "Gemlik’te baby shower, doğum karşılama ve hastane süsleme için balon, masa ve tamamlayıcı ürünleri Beymert’te keşfedin.",
    localHeading: "Baby shower hazırlığında renk ve ürün gruplarını birlikte planla.",
    localDescription:
      "Baby shower veya doğum karşılama hazırlığında balon, masa detayları ve küçük dekoratif parçaları aynı konsept altında değerlendirmek seçim sürecini kolaylaştırır.",
    localPageHref: "/gemlik-parti-malzemeleri",
    localPageLabel: "Gemlik parti malzemeleri sayfasına git",
    regionalPageHref: "/bursa-parti-malzemeleri",
    regionalPageLabel: "Bursa parti malzemeleri sayfasını incele",
  },
  "hediyelik-esya": {
    title: "Gemlik Hediyelik Eşya",
    description:
      "Gemlik’te hediyelik eşya seçeneklerini Beymert’te keşfedin; özel günler için güncel ürünleri mağazadan doğrulayın.",
    localHeading: "Özel günler için hediyelik seçeneklerini keşfet.",
    localDescription:
      "Hediyelik seçerken kutlamanın türünü ve kullanım amacını göz önünde bulundurabilir, güncel seçenekleri mağazadan doğrulayabilirsin.",
    localPageHref: "/gemlik-parti-malzemeleri",
    localPageLabel: "Gemlik parti malzemeleri sayfasına git",
    regionalPageHref: "/bursa-parti-malzemeleri",
    regionalPageLabel: "Bursa parti malzemeleri sayfasını incele",
  },
  "kina-bekarliga-veda-urunleri": {
    title: "Gemlik Kına & Bekarlığa Veda Malzemeleri",
    description:
      "Gemlik’te kına gecesi ve bekarlığa veda için parti aksesuarı, dekor ve konsept tamamlayıcılarını Beymert’te keşfedin.",
    localHeading: "Kına ve bekarlığa veda hazırlığını konsept üzerinden kur.",
    localDescription:
      "Aksesuar, balon ve dekor parçalarını aynı tema içinde değerlendirmek hazırlığı kolaylaştırır. Mağazaya gelmeden önce güncel ürün ve renk seçeneklerini sorabilirsin.",
    localPageHref: "/gemlik-parti-malzemeleri",
    localPageLabel: "Gemlik parti malzemeleri sayfasına git",
    regionalPageHref: "/bursa-parti-malzemeleri",
    regionalPageLabel: "Bursa parti malzemeleri sayfasını incele",
  },
  "tul-cesitleri-kurdele-tuhafiye-aksesuar": {
    title: "Gemlik Tül, Kurdele & Tuhafiye",
    description:
      "Gemlik’te tül, saten kurdele, paketleme ve özel gün hazırlıklarında kullanılan tuhafiye ürünlerini Beymert’te keşfedin.",
    localHeading: "Tül ve kurdeleyi kullanım amacına göre karşılaştır.",
    localDescription:
      "Paketleme, masa süslemesi, söz-nişan hazırlığı veya doğum günü dekoru için gerekli renk, doku ve miktar farklı olabilir. Belirli bir ton arıyorsan mağazada karşılaştırma yapmak faydalıdır.",
    localPageHref: "/gemlik-tuhafiye",
    localPageLabel: "Gemlik tuhafiye sayfasına git",
    regionalPageHref: "/bursa-tuhafiye",
    regionalPageLabel: "Bursa tuhafiye sayfasını incele",
  },
};

export function getCategorySeoContent(category: Category): CategorySeoContent {
  const configured = categorySeoBySlug[category.slug];

  if (configured) {
    return configured;
  }

  return {
    title: `${category.name} | Gemlik`,
    description: `${category.shortDescription} Gemlik’teki Beymert mağazasında güncel ürün ve stok bilgisini doğrulayabilirsin.`,
    localHeading: `Gemlik’te ${category.name.toLocaleLowerCase("tr-TR")} seçeneklerini keşfet.`,
    localDescription:
      "Ürün seçenekleri ve stok durumu dönemsel olarak değişebilir. Güncel bilgi için mağazaya gelmeden önce WhatsApp üzerinden iletişime geçebilirsin.",
    localPageHref: "/kategoriler",
    localPageLabel: "Tüm kategorileri incele",
    regionalPageHref: "/iletisim",
    regionalPageLabel: "Mağaza iletişim bilgilerini gör",
  };
}
