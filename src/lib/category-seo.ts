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

const guideLinks = {
  party: {
    localPageHref: "/gemlik-parti-malzemeleri",
    localPageLabel: "Gemlik parti malzemeleri rehberine git",
    regionalPageHref: "/bursa-parti-malzemeleri",
    regionalPageLabel: "Bursa parti malzemeleri sayfasını incele",
  },
  notions: {
    localPageHref: "/gemlik-tuhafiye",
    localPageLabel: "Gemlik tuhafiye sayfasına git",
    regionalPageHref: "/bursa-tuhafiye",
    regionalPageLabel: "Bursa tuhafiye sayfasını incele",
  },
} as const;

function categorySeo(
  guide: keyof typeof guideLinks,
  title: string,
  description: string,
  localHeading: string,
  localDescription: string,
): CategorySeoContent {
  return { title, description, localHeading, localDescription, ...guideLinks[guide] };
}

// Published CMS category slugs reviewed on 2026-12-09. CMS descriptions remain
// editable; these entries control only search metadata and local guidance.
const categorySeoBySlug: Record<string, CategorySeoContent> = {
  "balonlar-balon-aksesuarlari": categorySeo(
    "party",
    "Gemlik Balon & Helyumlu Balon",
    "Gemlik’te helyumlu, folyo, krom ve tematik balonlar ile balon aksesuarlarını Beymert’te incele. Güncel renk ve ürün bilgisini mağazadan sor.",
    "Balon seçimini kutlamanın temasına göre yap",
    "Rakam, folyo, lateks veya krom balon seçerken etkinliğin türünü, renk paletini ve kullanım alanını birlikte değerlendir.",
  ),
  "parti-malzemeleri": categorySeo(
    "party",
    "Gemlik Parti & Doğum Günü Malzemeleri",
    "Gemlik’te doğum günü ve özel günler için parti süsleri, masa ürünleri, mumlar ve aksesuar kategorilerini Beymert’te keşfet.",
    "Kutlamanın masa ve dekor detaylarını planla",
    "Masa örtüsü, servis ürünleri, arka fon ve pasta süslerini etkinliğin temasıyla uyumlu seçebilirsin.",
  ),
  "bebek-dogum-urunleri": categorySeo(
    "party",
    "Gemlik Bebek & Baby Shower Ürünleri",
    "Gemlik’te baby shower, doğum karşılama ve hastane süsleme hazırlıklarına yönelik ürün seçenekleri için Beymert mağazasıyla iletişime geç.",
    "Bebek kutlamasında renk ve dekor uyumunu düşün",
    "Baby shower veya doğum karşılamada masa, balon ve küçük dekoratif detayları bir konsept etrafında planlayabilirsin.",
  ),
  "kina-bekarliga-veda-urunleri": categorySeo(
    "party",
    "Gemlik Kına & Bekarlığa Veda Ürünleri",
    "Gemlik’te kına gecesi ve bekarlığa veda hazırlıkları için aksesuar ve dekor seçeneklerini Beymert mağazasından öğren.",
    "Kına ve bekarlığa veda temasını oluştur",
    "Etkinliğin renklerini, aksesuarlarını ve dekor detaylarını birlikte planlamak seçim yapmayı kolaylaştırır.",
  ),
  "hediyelik-esya": categorySeo(
    "party",
    "Gemlik Hediyelik Eşya",
    "Gemlik’te doğum günü ve diğer özel günlere yönelik hediyelik eşya seçenekleri hakkında Beymert mağazasından bilgi al.",
    "Hediye seçimini özel güne göre yap",
    "Hediye alacağın kişiyi, kutlama türünü ve sunum biçimini düşünerek seçenekleri mağazada değerlendirebilirsin.",
  ),
  "tul-cesitleri-kurdele-tuhafiye-aksesuar": categorySeo(
    "notions",
    "Gemlik Tül, Kurdele & Tuhafiye",
    "Gemlik’te tül, saten kurdele, paketleme ve süsleme için tuhafiye ürünlerini Beymert’te incele; güncel renk ve çeşit bilgisini sor.",
    "Tül ve kurdeleyi kullanım amacına göre karşılaştır",
    "Paketleme, masa süslemesi ve el işi hazırlığında ihtiyaç duyulan renk, doku ve genişlik farklı olabilir. Tonları mağazada karşılaştırabilirsin.",
  ),
  "hediye-kutulari-cantalari-paketleme": categorySeo(
    "notions",
    "Gemlik Hediye Kutusu & Paketleme",
    "Gemlik’te hediye kutuları, hediye çantaları, dolgu ve paketleme malzemelerini Beymert’te incele. Güncel model ve ölçüleri mağazadan sor.",
    "Hediyenin paketini sunuma göre seç",
    "Kutunun ölçüsünü, çantanın boyunu ve tamamlayıcı paketleme detaylarını hediyenin biçimiyle uyumlu planla.",
  ),
  "cicek-buketleri-aranjmanlar": categorySeo(
    "party",
    "Gemlik Çiçek Buketleri & Aranjmanlar",
    "Gemlik’te çiçek buketi ve aranjman seçenekleri hakkında bilgi almak için Beymert mağazasıyla iletişime geç. Güncel seçenekleri mağazadan öğren.",
    "Çiçek sunumunu özel güne göre planla",
    "Kutlama türü, renk tercihleri ve sunum biçimi aranjman seçimini etkileyebilir. Güncel seçenekler için mağazaya danışabilirsin.",
  ),
  "folyo-balonlar": categorySeo(
    "party",
    "Gemlik Folyo, Harf & Rakam Balonlar",
    "Gemlik’te folyo harf, rakam ve figürlü balon modellerini Beymert kataloğundan incele. Ölçü ve güncel renk seçeneklerini mağazadan sor.",
    "Folyo balonları kutlamanın mesajına göre seç",
    "Yaş, isim veya tema için kullanılacak harf, rakam ve figürleri yerleşim alanına göre planlayabilirsin.",
  ),
  "metalik-balonlar": categorySeo(
    "party",
    "Gemlik Metalik Lateks Balonlar",
    "Gemlik’te parlak metalik yüzeyli lateks balonları Beymert’te keşfet. Kutlamanın renk paletine uygun seçenekleri mağazadan öğren.",
    "Metalik balonlarla renk uyumu oluştur",
    "Metalik yüzeyleri düz renk balonlar veya masa dekoruyla dengeleyerek kutlama temasına uygun bir görünüm planlayabilirsin.",
  ),
  "krom-balonlar": categorySeo(
    "party",
    "Gemlik Krom Balonlar",
    "Gemlik’te krom parlaklığına sahip balon seçeneklerini Beymert kataloğunda incele; özel günler için güncel renk ve çeşit bilgisini sor.",
    "Krom balonlarla parlak detaylar planla",
    "Krom yüzeyli balonları kullanacağın arka fon, ışık ve diğer dekor renkleriyle birlikte değerlendir.",
  ),
  "retro-balonlar": categorySeo(
    "party",
    "Gemlik Retro & Mat Lateks Balonlar",
    "Gemlik’te doğal, mat ve nostaljik tonlarda retro lateks balonları Beymert’te incele. Güncel renk seçeneklerini mağazadan doğrula.",
    "Retro tonları dekorunla eşleştir",
    "Mat ve doğal renkli balonları benzer tonlardaki masa örtüsü veya arka fonla birlikte planlayabilirsin.",
  ),
  "baskili-ve-diger-lateks-balonlar": categorySeo(
    "party",
    "Gemlik Baskılı & Cinsiyet Belirleme Balonları",
    "Gemlik’te baskılı, şeffaf, kalp ve cinsiyet belirleme balonlarını Beymert kataloğunda incele. Güncel renk ve modelleri mağazadan sor.",
    "Baskılı balonu kutlamanın temasına göre seç",
    "Cinsiyet belirleme, futbol teması veya kalp biçimi gibi farklı balon türlerini etkinliğin amacı ve dekoruyla eşleştir.",
  ),
  "balon-aksesuarlari": categorySeo(
    "party",
    "Gemlik Balon Aksesuarları & Standları",
    "Gemlik’te balon pompası, stand, kutu ve yardımcı balon süsleme malzemelerini Beymert’te incele. İhtiyacına uygun modeli mağazadan sor.",
    "Balon dekorunu kurulum alanına göre planla",
    "Balon sayısı, kullanılacak stand ve yerleşim alanı hangi yardımcı malzemelere ihtiyaç duyacağını belirler.",
  ),
  "bannerlar-parti-yazilari": categorySeo(
    "party",
    "Gemlik Doğum Günü Banner & Parti Yazıları",
    "Gemlik’te İyi Ki Doğdun, Happy Birthday bannerları ve özel günlere yönelik dekoratif parti yazılarını Beymert kataloğundan incele.",
    "Parti yazısını arka fonla uyumlu seç",
    "Bannerın uzunluğunu, yazı rengini ve yerleştirileceği alanı kutlamanın dekoruyla birlikte planlayabilirsin.",
  ),
  "kullan-at-servis-urunleri": categorySeo(
    "party",
    "Gemlik Kullan-At Tabak, Bardak & Servis",
    "Gemlik’te parti sofraları için kullan-at tabak, bardak, peçete ve servis ürünlerini Beymert’te incele; güncel çeşitleri mağazadan sor.",
    "Parti sofrasının servis ihtiyaçlarını belirle",
    "Davetli sayısı, ikram türü ve masa düzenine göre tabak, bardak ve diğer servis malzemelerini planlayabilirsin.",
  ),
  "masa-ortuleri-masa-etekleri": categorySeo(
    "party",
    "Gemlik Parti Masa Örtüsü & Masa Etekleri",
    "Gemlik’te doğum günü ve özel günler için masa örtüsü ve dekoratif masa eteği seçeneklerini Beymert kataloğunda incele.",
    "Masa süslemesini ölçü ve renge göre planla",
    "Masanın genişliğini, yüksekliğini ve dekor temasını düşünerek örtü ile masa eteğinin uyumunu değerlendirebilirsin.",
  ),
  "arka-fon-parti-suslemeleri": categorySeo(
    "party",
    "Gemlik Arka Fon & Parti Süsleri",
    "Gemlik’te arka fon perdeleri, sarkıt süsler ve dekoratif parti süslerini Beymert’te incele. Güncel model seçeneklerini mağazadan sor.",
    "Fotoğraf alanının arka fonunu planla",
    "Arka fonun boyutunu, yerleşeceği alanı ve kullanılacak diğer dekor öğelerini kutlama temasına göre değerlendir.",
  ),
  "parti-ikram-sunum-urunleri": categorySeo(
    "party",
    "Gemlik Parti İkram & Sunum Malzemeleri",
    "Gemlik’te muffin ve popcorn kapları, tatlı sunumu ve pasta standı gibi parti ikram ürünlerini Beymert kataloğunda incele.",
    "İkramların sunum düzenini oluştur",
    "Sunulacak yiyeceklerin türünü ve porsiyon sayısını düşünerek kap ve stand seçimini masa düzenine göre planla.",
  ),
  "mumlar-pasta-susleri": categorySeo(
    "party",
    "Gemlik Pasta Mumları & Pasta Süsleri",
    "Gemlik’te doğum günü pastaları için mum, pasta üstü yazı ve süsleme seçenekleri hakkında Beymert mağazasından güncel bilgi al.",
    "Pasta süsünü temaya uygun seç",
    "Pastanın boyutu, renkleri ve kutlamanın teması hangi dekoratif detayların uygun olacağını belirler.",
  ),
  "parti-aksesuarlari": categorySeo(
    "party",
    "Gemlik Parti Aksesuarları",
    "Gemlik’te doğum günü ve özel gün kutlamaları için parti tacı, şapka, gözlük ve kuşak seçeneklerini Beymert mağazasından sor.",
    "Kutlamaya uygun aksesuarları planla",
    "Aksesuarları etkinliğin konseptine, katılımcıların kullanımına ve fotoğraf alanına göre değerlendirebilirsin.",
  ),
  "konfeti-parti-efektleri": categorySeo(
    "party",
    "Gemlik Konfeti & Parti Efektleri",
    "Gemlik’te konfeti ve parti efektleri hakkında Beymert mağazasından bilgi al. Etkinliğine uygun seçenekleri ve kullanım koşullarını sor.",
    "Parti efektlerini etkinlik alanına göre değerlendir",
    "Etkinliğin yapılacağı alanın kurallarını, temizlik koşullarını ve ürünlerin güvenli kullanım talimatlarını dikkate al.",
  ),
  "hediye-kutulari": categorySeo(
    "notions",
    "Gemlik Hediye Kutuları",
    "Gemlik’te farklı biçim ve ölçülerde hediye kutularını Beymert kataloğunda incele. Güncel model, renk ve boy bilgisini mağazadan sor.",
    "Hediye kutusunun ölçüsünü belirle",
    "Hediyenin boyutlarını ve kullanacağın dolgu malzemesini düşünerek kutunun iç hacmini ve biçimini karşılaştır.",
  ),
  "hediye-cantalari": categorySeo(
    "notions",
    "Gemlik Hediye Çantaları",
    "Gemlik’te hediye çantası renk, desen ve boy seçeneklerini Beymert kataloğunda incele. Güncel modelleri mağazadan doğrula.",
    "Hediye çantasını hediyenin boyuna göre seç",
    "Çantanın genişliği, yüksekliği ve sunum tarzı kadar kullanılacak kurdele veya pelür kâğıdı da görünümü etkileyebilir.",
  ),
  "kutu-sepet-dolgu-ve-susleme-malzemeleri": categorySeo(
    "notions",
    "Gemlik Hediye Kutusu & Sepet Dolgu Malzemeleri",
    "Gemlik’te renkli kırpık kâğıt, rafya ve dekoratif dolgu seçeneklerini Beymert kataloğunda incele. Güncel renkleri mağazadan sor.",
    "Kutu ve sepet dolgularını sunumla eşleştir",
    "Dolgu rengini ve dokusunu hediye kutusunun veya sepetin görünümüyle, miktarını ise kullanılacak hacimle uyumlu seç.",
  ),
};

export function getCategorySeoContent(category: Category): CategorySeoContent {
  if (Object.hasOwn(categorySeoBySlug, category.slug)) {
    return categorySeoBySlug[category.slug];
  }

  return {
    title: `${category.name} | Gemlik`,
    description: `${category.shortDescription} Gemlik’teki Beymert mağazasından güncel ürün bilgisi alabilirsin.`,
    localHeading: `Gemlik’te ${category.name.toLocaleLowerCase("tr-TR")} seçeneklerini keşfet.`,
    localDescription:
      "Ürün seçenekleri ve stok durumu dönemsel olarak değişebilir. Güncel bilgi için mağazaya gelmeden önce WhatsApp üzerinden iletişime geçebilirsin.",
    localPageHref: "/kategoriler",
    localPageLabel: "Tüm kategorileri incele",
    regionalPageHref: "/iletisim",
    regionalPageLabel: "Mağaza iletişim bilgilerini gör",
  };
}
