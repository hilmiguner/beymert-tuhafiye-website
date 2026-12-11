import type { Category } from "@/types/category";

export const categories: readonly Category[] = [
  {
    slug: "balonlar-balon-aksesuarlari",
    name: "Balonlar & Balon Aksesuarları",
    eyebrow: "Partinin imzası",
    shortDescription: "Helyum, folyo, krom ve tematik balon seçenekleri.",
    description:
      "Kutlamanın atmosferini tek dokunuşta değiştiren balon seçeneklerini keşfet. Helyumlu, folyo, krom ve farklı temalara uyum sağlayan alternatifler için Beymert’ten bilgi alabilirsin.",
    accent: "#d13f73",
    accentSoft: "#f9dce6",
    accentDark: "#8e3155",
    motif: "balloons",
    sortOrder: 1,
    highlights: ["Helyumlu balon", "Folyo balon", "Krom balon", "Tematik seçenekler"],
  },
  {
    slug: "baskili-ve-diger-lateks-balonlar",
    parentSlug: "balonlar-balon-aksesuarlari",
    level: 2,
    name: "Baskılı ve Diğer Lateks Balonlar",
    eyebrow: "Kutlamaya özel balonlar",
    shortDescription: "Şeffaf, kalp, cinsiyet, baskılı ve büyük boy lateks balon seçenekleri.",
    description:
      "Şeffaf, kalp şeklinde, cinsiyet belirleme, baskılı ve büyük boy lateks balon seçeneklerini keşfet. Güncel renk ve modelleri Beymert’in Gemlik mağazasından doğrulayabilirsin.",
    accent: "#9676b9",
    accentSoft: "#eee8f6",
    accentDark: "#5e4778",
    motif: "reveal",
    sortOrder: 1,
    highlights: ["Baskılı balonlar", "Lateks balonlar", "Cinsiyet belirleme"],
  },
  {
    slug: "parti-malzemeleri",
    name: "Parti Malzemeleri",
    eyebrow: "Her yaşa kutlama",
    shortDescription: "Masa, dekor, mum ve tamamlayıcı doğum günü ürünleri.",
    description:
      "Çocuk ve yetişkin doğum günleri için masa üstü ürünlerden dekoratif tamamlayıcılara kadar farklı seçenekleri bir araya getiriyoruz.",
    accent: "#c85b69",
    accentSoft: "#fde8e7",
    accentDark: "#7c3640",
    motif: "birthday",
    sortOrder: 2,
    highlights: ["Masa dekoru", "Mumlar", "Tematik süsler", "Parti aksesuarları"],
  },
  {
    slug: "bebek-dogum-urunleri",
    name: "Bebek & Doğum Ürünleri",
    eyebrow: "Tatlı bir başlangıç",
    shortDescription: "Baby shower ve doğum karşılama hazırlıkları.",
    description:
      "Baby shower, hastane odası ve doğum karşılama kutlamaları için yumuşak renklerden tematik detaylara uzanan ürünleri keşfet.",
    accent: "#c08aa3",
    accentSoft: "#f7eaf0",
    accentDark: "#765165",
    motif: "baby",
    sortOrder: 3,
    highlights: ["Baby shower", "Doğum karşılama", "Hastane süsleme", "Masa detayları"],
  },
  {
    slug: "hediyelik-esya",
    name: "Hediyelik Eşya",
    eyebrow: "Özel günlere hediyeler",
    shortDescription: "Özel günler için hediyelik eşya seçenekleri.",
    description:
      "Doğum günü ve diğer özel günler için hediye seçerken kutlamanın türünü, hediye alacağın kişiyi ve sunum biçimini göz önünde bulundurabilirsin. Hediyelik eşya seçenekleri hakkında Beymert’in Gemlik mağazasından güncel bilgi alabilirsin.",
    accent: "#a36c55",
    accentSoft: "#f5e9e3",
    accentDark: "#684434",
    motif: "gift",
    sortOrder: 5,
    highlights: ["Hediye seçimi", "Özel günler", "Sunum detayları"],
  },
  {
    slug: "kina-bekarliga-veda-urunleri",
    name: "Kına & Bekarlığa Veda Ürünleri",
    eyebrow: "Geceye enerji kat",
    shortDescription: "Kına ve bekarlığa veda için eğlenceli parti detayları.",
    description:
      "Kına gecesi ve bekarlığa veda kutlamalarında kullanabileceğin aksesuar, dekor ve konsept tamamlayıcılarını planlamak için Beymert’in Gemlik mağazasından bilgi alabilirsin. Güncel ürün ve renk seçeneklerini mağazadan doğrulayabilirsin.",
    accent: "#ba4e70",
    accentSoft: "#f8e1e8",
    accentDark: "#793047",
    motif: "celebration",
    sortOrder: 6,
    highlights: ["Kına", "Bride to be", "Parti aksesuarları", "Dekoratif detaylar"],
  },
  {
    slug: "tul-cesitleri-kurdele-tuhafiye-aksesuar",
    name: "Tül Çeşitleri, Kurdele, Tuhafiye & Aksesuar",
    eyebrow: "Detayları tamamla",
    shortDescription: "Tül, kurdele ve yaratıcı hazırlıklara eşlik eden tuhafiye ürünleri.",
    description:
      "Dekor, paketleme ve el işi hazırlıklarında kullanabileceğin tül, kurdele ve seçili tuhafiye ürünlerini Beymert’te keşfet.",
    accent: "#b28b72",
    accentSoft: "#f4ebe5",
    accentDark: "#705744",
    motif: "ribbon",
    sortOrder: 8,
    highlights: ["Tül", "Kurdele", "Paketleme", "Tuhafiye"],
  },
];

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}
