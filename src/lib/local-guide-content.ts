import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

type LocalGuide = {
  title: string;
  description: string;
  name: string;
  eyebrow: string;
  heading: string;
  intro: string;
  guideHeading: string;
  guideIntro: string;
  tipsHeading: string;
  tips: readonly (readonly [string, string])[];
  related: readonly (readonly [string, string])[];
  visit: string;
  groupSlugs: readonly string[];
  primarySlugs: readonly string[];
  productGroups: readonly string[];
};

export const localGuides = {
  "gemlik-parti-malzemeleri": {
    "title": "Gemlik Parti Malzemeleri | Balon ve Doğum Günü",
    "description": "Gemlik’te doğum günü süsleri, folyo ve helyumlu balonlar, banner, masa ve servis ürünlerini Beymert kataloğunda incele. Mağazadan güncel bilgi al.",
    "name": "Gemlik Parti Malzemeleri",
    "eyebrow": "Gemlik · Bursa",
    "heading": "Gemlik’te doğum günü ve parti malzemeleri.",
    "intro": "Doğum günü, bebek karşılama veya cinsiyet belirleme kutlaması hazırlıyorsan balon, parti yazısı, masa ve ikram ürünlerini Beymert’in Gemlik kataloğunda birlikte inceleyebilirsin. Kutlamana uygun ürün gruplarından başlayıp renk ve model seçeneklerini mağazadan doğrula.",
    "guideHeading": "Kutlamana uygun ürün grubundan başla.",
    "guideIntro": "Yayındaki kategorilerden doğrudan ürün sayfalarına geç; her ürünün fotoğraflarını ve mevcut açıklamasını incele.",
    "tipsHeading": "Doğum günü hazırlığı için alışveriş listesi",
    "tips": [
      [
        "Balon ve arka fon",
        "Yaş veya isim için folyo rakam ve harf balonlarını, renk paleti için lateks balonları ve fotoğraf alanı için arka fonu planla."
      ],
      [
        "Masa ve ikram",
        "Davetli sayısına göre tabak, bardak, peçete, masa örtüsü ve ikram kaplarını belirle."
      ],
      [
        "Son detaylar",
        "Banner, pasta süsü ve aksesuarları kutlamanın temasıyla eşleştir. Belirli modeli mağazadan sor."
      ]
    ],
    "related": [
      [
        "/gemlik-tuhafiye",
        "Gemlik tül ve kurdele rehberi"
      ],
      [
        "/bursa-parti-malzemeleri",
        "Bursa’dan mağazaya gelmeden önce"
      ]
    ],
    "visit": "Gemlik’te mağazaya gelmeden önce kutlama tarihini, renk paletini ve aradığın ürünleri WhatsApp üzerinden paylaşarak güncel seçenekleri sorabilirsin.",
    "groupSlugs": [
      "folyo-balonlar",
      "baskili-ve-diger-lateks-balonlar",
      "balon-aksesuarlari",
      "bannerlar-parti-yazilari",
      "kullan-at-servis-urunleri",
      "masa-ortuleri-masa-etekleri",
      "arka-fon-parti-suslemeleri",
      "parti-ikram-sunum-urunleri",
      "mumlar-pasta-susleri",
      "parti-aksesuarlari",
      "balonlar-balon-aksesuarlari",
      "parti-malzemeleri",
      "bebek-dogum-urunleri",
      "kina-bekarliga-veda-urunleri"
    ],
    "primarySlugs": [
      "balonlar-balon-aksesuarlari",
      "parti-malzemeleri"
    ],
    "productGroups": [
      "folyo-balonlar",
      "bannerlar-parti-yazilari",
      "kullan-at-servis-urunleri",
      "balon-aksesuarlari",
      "balonlar-balon-aksesuarlari",
      "parti-malzemeleri"
    ]
  },
  "bursa-parti-malzemeleri": {
    "title": "Bursa Parti Malzemeleri | Gemlik Mağazası",
    "description": "Bursa’da parti malzemesi araştırıyorsan Gemlik’teki Beymert’in balon, masa süsü ve kutlama kataloğunu incele; mağaza adresini ve iletişimi gör.",
    "name": "Bursa Parti Malzemeleri",
    "eyebrow": "Bursa · Gemlik",
    "heading": "Bursa’da parti malzemesi arayanlar için Gemlik mağazası.",
    "intro": "Beymert’in fiziksel mağazası Bursa’nın Gemlik ilçesindedir; Bursa merkezde ayrı bir şubesi yoktur. Bursa’dan veya çevre ilçelerden gelmeyi planlıyorsan önce balon, kutlama dekoru ve masa ürünlerinin katalog sayfalarına göz atabilir, aradığın modeli WhatsApp üzerinden sorabilirsin.",
    "guideHeading": "Mağazaya gelmeden önce kataloğu karşılaştır.",
    "guideIntro": "Bursa genelinden araştırırken farklı ürün gruplarına ve yayındaki örneklerine doğrudan ulaş.",
    "tipsHeading": "Bursa’dan alışveriş ziyareti planlarken",
    "tips": [
      [
        "Ürün listesini oluştur",
        "Kullanacağın alanı, davetli sayısını ve renklerini belirle; balon, dekor, masa örtüsü ve ikram malzemelerini listele."
      ],
      [
        "Modeli önceden sor",
        "Ürün sayfasının bağlantısını ve varsa aradığın rengi WhatsApp üzerinden paylaş. Katalog kaydı güncel stok garantisi değildir."
      ],
      [
        "Gerçek mağaza konumunu kullan",
        "Adres, iletişim ve yol tarifi aşağıdaki Gemlik mağazasına aittir. Gelmeden önce çalışma saatlerini kontrol edebilirsin."
      ]
    ],
    "related": [
      [
        "/gemlik-parti-malzemeleri",
        "Gemlik doğum günü ve parti alışveriş rehberi"
      ],
      [
        "/bursa-tuhafiye",
        "Bursa tül ve kurdele rehberi"
      ]
    ],
    "visit": "Bursa genelinden yola çıkmadan önce ürün ve renk bilgisi için mağazayı arayabilir, aşağıdaki gerçek Gemlik mağaza konumunu açabilirsin.",
    "groupSlugs": [
      "balonlar-balon-aksesuarlari",
      "folyo-balonlar",
      "krom-balonlar",
      "balon-aksesuarlari",
      "parti-malzemeleri",
      "arka-fon-parti-suslemeleri",
      "masa-ortuleri-masa-etekleri",
      "kullan-at-servis-urunleri",
      "bannerlar-parti-yazilari",
      "hediye-kutulari-cantalari-paketleme",
      "bebek-dogum-urunleri"
    ],
    "primarySlugs": [
      "balonlar-balon-aksesuarlari",
      "parti-malzemeleri"
    ],
    "productGroups": [
      "krom-balonlar",
      "arka-fon-parti-suslemeleri",
      "masa-ortuleri-masa-etekleri",
      "parti-ikram-sunum-urunleri",
      "balonlar-balon-aksesuarlari",
      "parti-malzemeleri"
    ]
  },
  "gemlik-tuhafiye": {
    "title": "Gemlik Tuhafiye | Tül, Kurdele ve Paketleme",
    "description": "Gemlik’te tül, saten kurdele ve hediye paketleme malzemeleri için Beymert’in ürün kategorilerini incele; güncel renk ve ölçüleri mağazadan sor.",
    "name": "Gemlik Tuhafiye",
    "eyebrow": "Gemlik · Bursa",
    "heading": "Gemlik’te tül, kurdele ve tuhafiye ürünleri.",
    "intro": "Paketleme, masa süslemesi ve el işi hazırlıklarında tül ve kurdele seçerken renk, genişlik ve kullanım alanı önemlidir. Beymert’in Gemlik mağazasında ilgili tuhafiye seçenekleri hakkında bilgi alabilir; hediye kutusu, çanta ve dolgu gibi tamamlayıcı ürünleri katalogdan inceleyebilirsin.",
    "guideHeading": "Tuhafiye ve tamamlayıcı paketleme ürünleri",
    "guideIntro": "Tül ve kurdele kategorisinden başlayabilir, hediye sunumunda kullanabileceğin kutu, çanta ve dolgu malzemelerine ayrı kategorilerden ulaşabilirsin.",
    "tipsHeading": "Renk ve ölçüye göre seçim yap",
    "tips": [
      [
        "Tül ve kurdele",
        "Masa dekoru veya paketleme için gereken genişliği ve kullanım miktarını belirle. Güncel tül seçeneklerini mağazadan sor."
      ],
      [
        "Hediye kutusu ve çantası",
        "Hediyenin ölçüsüne göre kutu veya çanta seç; dolgu malzemesi ve kurdeleyle sunumu tamamla."
      ],
      [
        "Renk uyumu",
        "Ekrandaki renk tonu gerçek üründen farklı olabilir. Aynı konseptteki renkleri mağazada yan yana karşılaştır."
      ]
    ],
    "related": [
      [
        "/gemlik-parti-malzemeleri",
        "Gemlik balon ve parti ürünleri"
      ],
      [
        "/bursa-tuhafiye",
        "Bursa’dan tuhafiye araştıranlar için"
      ]
    ],
    "visit": "Gemlik’te belirli bir kurdele tonu, tül veya paketleme ölçüsü arıyorsan gelmeden önce WhatsApp’tan güncel seçenekleri sor.",
    "groupSlugs": [
      "tul-cesitleri-kurdele-tuhafiye-aksesuar",
      "hediye-kutulari-cantalari-paketleme",
      "hediye-kutulari",
      "hediye-cantalari",
      "kutu-sepet-dolgu-ve-susleme-malzemeleri",
      "balon-aksesuarlari"
    ],
    "primarySlugs": [
      "tul-cesitleri-kurdele-tuhafiye-aksesuar"
    ],
    "productGroups": [
      "tul-cesitleri-kurdele-tuhafiye-aksesuar",
      "hediye-kutulari",
      "hediye-cantalari",
      "kutu-sepet-dolgu-ve-susleme-malzemeleri",
      "hediye-kutulari-cantalari-paketleme"
    ]
  },
  "bursa-tuhafiye": {
    "title": "Bursa Tuhafiye | Gemlik Tül ve Kurdele",
    "description": "Bursa’da tül, kurdele ve hediye paketleme ürünü arayanlar için Beymert’in Gemlik mağazası, katalog bağlantıları, iletişim ve yol tarifi.",
    "name": "Bursa Tuhafiye",
    "eyebrow": "Bursa · Gemlik",
    "heading": "Bursa’da tuhafiye arayanlar için Gemlik’te bir mağaza.",
    "intro": "Beymert’in fiziksel mağazası Bursa’nın Gemlik ilçesindedir; Bursa merkezde ayrı bir şubesi yoktur. Tül, saten kurdele ve hediye paketleme ürünü araştırırken katalogdaki seçenekleri inceleyebilir, renk veya ölçü bilgisini mağazaya gelmeden önce doğrulayabilirsin.",
    "guideHeading": "Aradığın ürünün kategorisine doğrudan ulaş.",
    "guideIntro": "Bursa’dan ürün araştırırken tuhafiye ve ayrı paketleme kategorilerini karşılaştır; yayındaki ürün sayfalarından ölçü ve kullanım bilgilerine göz at.",
    "tipsHeading": "Mağaza ziyaretinden önce ihtiyaçlarını netleştir",
    "tips": [
      [
        "Ölçünü belirle",
        "Paketleyeceğin hediyenin veya süsleyeceğin masanın ölçülerini not al. Kurdele genişliği ve tül miktarı kullanım amacına göre değişir."
      ],
      [
        "Renk örneğini paylaş",
        "Belirli bir tona ihtiyacın varsa renk örneğini ve ürün bağlantısını WhatsApp üzerinden paylaşarak seçenekleri sor."
      ],
      [
        "Ziyareti planla",
        "Aşağıdaki adres ve yol tarifi Gemlik mağazasına aittir. Güncel ürün bilgisi ve çalışma saatleri için iletişim kanallarını kullan."
      ]
    ],
    "related": [
      [
        "/gemlik-tuhafiye",
        "Gemlik tül, kurdele ve paketleme rehberi"
      ],
      [
        "/bursa-parti-malzemeleri",
        "Bursa parti malzemeleri araştırması"
      ]
    ],
    "visit": "Bursa veya çevre ilçelerden gelmeden önce aradığın ürünün modelini, rengini ve ölçüsünü mağazaya iletebilirsin.",
    "groupSlugs": [
      "tul-cesitleri-kurdele-tuhafiye-aksesuar",
      "hediye-kutulari-cantalari-paketleme",
      "hediye-cantalari",
      "hediye-kutulari",
      "kutu-sepet-dolgu-ve-susleme-malzemeleri"
    ],
    "primarySlugs": [
      "tul-cesitleri-kurdele-tuhafiye-aksesuar"
    ],
    "productGroups": [
      "tul-cesitleri-kurdele-tuhafiye-aksesuar",
      "hediye-cantalari",
      "hediye-kutulari",
      "kutu-sepet-dolgu-ve-susleme-malzemeleri",
      "hediye-kutulari-cantalari-paketleme"
    ]
  }
} satisfies Record<string, LocalGuide>;

export type LocalGuideKey = keyof typeof localGuides;
export const homeGuideSlugs = ["balonlar-balon-aksesuarlari","parti-malzemeleri","hediye-kutulari-cantalari-paketleme","tul-cesitleri-kurdele-tuhafiye-aksesuar"] as const;

function assignedTo(product: Product, slug: string, categories: readonly Category[]) {
  const bySlug = new Map(categories.map((category) => [category.slug, category]));
  const assigned = new Set([product.categorySlug, ...(product.categorySlugs ?? [])]);
  for (const assignedSlug of assigned) {
    const seen = new Set<string>();
    let current = bySlug.get(assignedSlug);
    while (current && !seen.has(current.slug)) {
      if (current.slug === slug) return true;
      seen.add(current.slug);
      current = current.parentSlug ? bySlug.get(current.parentSlug) : undefined;
    }
  }
  return false;
}

// Only categories and products returned by the public CMS adapters may be linked.
// Draft/missing categories are not a source of associations.
export function getLocalGuideGroups(
  slugs: readonly string[],
  categories: readonly Category[],
  products: readonly Product[],
) {
  const bySlug = new Map(categories.map((category) => [category.slug, category]));
  return [...new Set(slugs)].flatMap((slug) => {
    const category = bySlug.get(slug);
    if (!category) return [];
    const matching = products.filter((product) => assignedTo(product, slug, categories));
    return [{
      category,
      products: matching,
    }];
  });
}

export function selectLocalGuideProducts(
  groups: ReturnType<typeof getLocalGuideGroups>,
  limit = 4,
) {
  const selected: Product[] = [];
  const seen = new Set<string>();
  // First pass prioritizes one unique example per relevant category.
  for (const group of groups) {
    if (selected.length >= limit) break;
    const candidate = group.products.find((product) => product.images?.length && !seen.has(product.slug))
      ?? group.products.find((product) => !seen.has(product.slug));
    if (!candidate) continue;
    selected.push(candidate);
    seen.add(candidate.slug);
  }
  // A small or fallback catalogue can fill the remaining slots.
  for (const group of groups) {
    for (const product of group.products) {
      if (selected.length >= limit) return selected;
      if (seen.has(product.slug)) continue;
      selected.push(product);
      seen.add(product.slug);
    }
  }
  return selected;
}
