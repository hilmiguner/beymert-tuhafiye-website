import type { Category } from "@/types/category";
import type { ContentImage } from "@/types/media";
import type { Product } from "@/types/product";

const META_LIMIT = 160;
const localSuffix = " Beymert, Gemlik.";

// Summaries reviewed against the exact CMS short description. A CMS edit
// automatically invalidates the override rather than leaving stale metadata.
const reviewedSummaries: Record<string, { source: string; summary: string }> = {
  "16-inc-folyo-harf-balonlar": {
    source: "16 inç folyo harf balonlar, isim ve özel yazılar oluşturmak için ideal dekorasyon ürünleridir. Gold ve gümüş renk seçenekleriyle doğum günü ve özel gün süslemelerinde kullanılabilir.",
    summary: "16 inç folyo harf balonlarla isim ve özel yazılar oluştur; gold ve gümüş seçeneklerini kutlama dekorunla eşleştir.",
  },
  "16-inc-folyo-rakam-balonlar": {
    source: "16 inç folyo rakam balonlar, yaş, tarih, yıl ve özel sayı kombinasyonları oluşturmak için kullanılabilir. Gold ve gümüş renk seçenekleriyle farklı konseptlere ve her türlü kutlama süslemesine uyum sağlar.",
    summary: "16 inç folyo rakam balonlarla yaş, tarih ve özel sayı kombinasyonları oluştur. Gold ve gümüş renkleri incele.",
  },
  "34-inc-folyo-harf-balonlar": {
    source: "34 inç (76 cm) folyo harf balonlarla istediğiniz isim ve kelimeleri oluşturabilirsiniz. Gold ve gümüş renk seçenekleriyle tüm özel gün ve parti süslemelerine uygundur.",
    summary: "34 inç folyo harf balonlarla isim ve kelimeler oluştur; gold ve gümüş renkleri özel gün süslemelerinde değerlendir.",
  },
  "balon-bandi": {
    source: "Balon bandı; doğum günü, baby shower, cinsiyet partisi, söz, nişan, düğün ve tüm özel gün organizasyonlarında balonları birbirine sabitlemek için kullanılan çift taraflı yapışkanlı süsleme malzemesidir. Özellikle küçük balonları büyük balonların üzerine yerleştirmek, balon zincirlerini ilave balon eklemek ve dekoratif balon tasarımları hazırlamak için pratik kullanım sağlar.",
    summary: "Çift taraflı yapışkanlı balon bandı ile küçük balonları büyük balonlara sabitleyebilir, dekoratif balon tasarımları hazırlayabilirsin.",
  },
  "balon-konfetileri": {
    source: "Balon konfetileri; şeffaf balonların içerisine yerleştirilerek doğum günü, baby shower, cinsiyet partisi, söz, nişan ve tüm özel gün organizasyonlarında kullanılan dekoratif süsleme malzemeleridir. İnce, hafif ve parlak yapılarıyla balon süslemelerinin yanı sıra doğum günü ve davet masalarında, hediye kutularında ve fotoğraf çekim alanlarında kullanılabilir. Masa üzerine doğrudan serpiştirilerek veya şeffaf masa koruyucularının altına yerleştirilerek dekorasyonlara renkli ve ışıltılı bir görünüm kazandırır.",
    summary: "Şeffaf balonların içi, hediye kutuları ve parti masaları için ince, hafif ve parlak dekoratif balon konfetilerini incele.",
  },
  "balon-kroseleri": {
    source: "Balon kroşeleri; doğum günü, baby shower, cinsiyet partisi, söz, nişan, düğün ve tüm özel gün organizasyonlarında balon zincirlerini, balon süslemelerini ve dekoratif aksesuarları duvar veya tavana sabitlemek için kullanılan yapışkanlı tutuculardır. Küçük ve pratik tasarımı sayesinde balon dekorasyonlarının kolayca yerleştirilmesine yardımcı olur.",
    summary: "Balon zincirlerini, balon süslemelerini ve dekoratif aksesuarları duvara veya tavana sabitlemek için yapışkanlı balon kroşeleri.",
  },
  "balon-kurdelesi-ve-fiyonklar": {
    source: "Balon kurdelesi ve fiyonklar; doğum günü, baby shower, cinsiyet partisi, söz, nişan, düğün ve tüm özel gün organizasyonlarında balon bağlama, balon buketleri hazırlama ve dekoratif süslemelerde kullanılan saten kurdele ve fiyonk çeşitleridir. Farklı renk ve farklı boyut seçenekleriyle balon süslemelerine zarif ve şık bir görünüm kazandırır.",
    summary: "Balon bağlama, balon buketi hazırlama ve dekoratif süslemeler için saten kurdele ve fiyonk seçeneklerini incele.",
  },
  "balon-kutulari-harfli": {
    source: "Harfli balon kutuları; doğum günü, baby shower, cinsiyet partisi, bebek karşılama, diş buğdayı ve özel gün organizasyonlarında kullanılan dekoratif süsleme kutularıdır. Beyaz çerçevesi ve şeffaf ön yüzeyi sayesinde içerisine yerleştirilen balonları ön plana çıkarır. ONE, TWO, BOY, GIRL ve BABY yazı seçenekleriyle kutlama konseptlerine uygun süslemeler hazırlanabilir.",
    summary: "Şeffaf ön yüzeyli harfli balon kutularını ONE, TWO, BOY, GIRL ve BABY yazılarıyla kutlama dekorunda değerlendir.",
  },
  "balon-pompalari": {
    source: "Balon pompaları; doğum günü, baby shower, cinsiyet partisi, söz, nişan ve tüm özel gün organizasyonlarında balonları pratik ve kolay bir şekilde şişirmek için kullanılan manuel el pompalarıdır. Elektrik gerektirmeyen, hafif ve taşınabilir yapısıyla balon süslemelerinin hazırlanmasını kolaylaştırır.",
    summary: "Balon süslemeleri için elektrik gerektirmeyen, hafif ve taşınabilir manuel balon pompalarını incele.",
  },
  "balon-rafyalari": {
    source: "Balon rafyaları; doğum günü, baby shower, cinsiyet partisi, söz, nişan, düğün ve tüm özel gün organizasyonlarında balon bağlama, balon buketleri hazırlama ve dekoratif süslemelerde kullanılan renkli rafya ipleridir. Bobin şeklinde sunulan yapısıyla pratik kullanım sağlar. Farklı renk seçenekleri sayesinde balon ve organizasyon konseptleriyle uyumlu süslemeler hazırlanabilir.",
    summary: "Balon bağlama, balon buketi hazırlama ve dekoratif süslemeler için bobin şeklindeki renkli rafya iplerini incele.",
  },
  "balon-standlari": {
    source: "Şeffaf balon standları; doğum günü, baby shower, cinsiyet partisi, bekarlığa veda, kına, nikâh, söz, nişan ve tüm özel gün organizasyonlarında balonları farklı yüksekliklerde sergilemek için kullanılan, kurulumu kolay dekoratif balon tutuculardır. Helyum kullanmadan uçan balon görünümü oluşturur. Kolayca sökülüp saklanabilir ve tekrar kullanılabilir.",
    summary: "Balonları farklı yüksekliklerde sergilemek ve helyum kullanmadan uçan balon görünümü oluşturmak için şeffaf balon standları.",
  },
  "balon-zinciri-aparati": {
    source: "Balon zinciri aparatı; doğum günü, baby shower, cinsiyet partisi, söz, nişan, düğün ve tüm özel gün organizasyonlarında balon zincirleri, balon kemerleri ve dekoratif balon süslemeleri hazırlamak için kullanılan, 5 metre uzunluğunda, 110 delikli şeffaf balon şerididir. Balonların düzenli ve pratik şekilde bir araya getirilmesini sağlar.",
    summary: "Balon zinciri ve balon kemeri hazırlamak için 5 metre uzunluğunda, 110 delikli şeffaf balon zinciri aparatı.",
  },
  "bebek-ve-bebek-karsilama-bannerlari": {
    source: "Bebek karşılama, Baby Shower, Hoş Geldin Bebeğim, cinsiyet belirleme, mevlid, yarım yaş, Dişim Çıktı, ilk yaş ve sünnet kutlamaları için farklı renk ve tasarımlarda banner ve parti yazısı çeşitleri.",
    summary: "Bebek karşılama, baby shower, cinsiyet belirleme, diş buğdayı ve ilk yaş kutlamaları için banner ve parti yazılarını incele.",
  },
  "deniz-kizi-ve-deniz-canlilari-folyo-balonlar": {
    source: "Deniz kızı, yengeç, köpek balığı ve deniz canlıları folyo balon modelleri. Deniz altı ve okyanus temalı doğum günü partileri için renkli folyo balon çeşitlerini keşfedin.",
    summary: "Deniz kızı, yengeç ve köpek balığı figürlü folyo balonlarla deniz altı ve okyanus temalı kutlamalar planla.",
  },
  "futbol-topu-baskili-lateks-balonlar": {
    source: "Futbol topu desenli, sarı-lacivert, sarı-kırmızı ve siyah-beyaz renk seçenekleriyle doğum günü, taraftar kutlamaları ve futbol temalı organizasyonlara renk katan baskılı lateks balonlar.",
    summary: "Futbol temalı kutlamalar için sarı-lacivert, sarı-kırmızı ve siyah-beyaz futbol topu desenli lateks balonları incele.",
  },
  "iyi-ki-dogdun-folyo-harf-balon-seti": {
    source: "İyi Ki Doğdun folyo harf balon seti, doğum günü kutlamalarında duvar ve arka fon süslemeleri için şık bir dekorasyon seçeneğidir. Farklı renk seçenekleriyle her konsepte uyum sağlar.",
    summary: "Doğum günü duvar ve arka fon dekoru için İyi Ki Doğdun folyo harf balon setinin renk seçeneklerini incele.",
  },
  "seffaf-balonlar": {
    source: "Şeffaf lateks balonlar, özel gün ve kutlama süslemeleriniz için şık bir seçenektir. Farklı renklerdeki balon konfetileriyle kendi tarzınıza uygun, göz alıcı tasarımlar oluşturabilirsiniz. Balon konfetilerini ayrıca mağazamızdan temin edebilirsiniz.",
    summary: "Özel gün süslemeleri için şeffaf lateks balonları farklı renklerde balon konfetileriyle birlikte değerlendirebilirsin.",
  },
  "ucan-balon-buketleri": {
    source: "Balon buketleri; doğum günü, evlilik teklifi, yıldönümü, baby shower, cinsiyet partisi, söz, nişan ve tüm özel gün kutlamalarında kullanılan dekoratif balon demetleridir. 7 çubuklu şeffaf balon standında veya saf helyumla uçan balon buketi olarak tercih edilebilir. Folyo, metalik, krom, pastel ve retro balon çeşitleriyle farklı renk ve konseptlerde hazırlanabilir. Balon sayısı, renkleri ve tasarımı tercihe göre belirlenebilir.",
    summary: "Şeffaf balon standında veya helyumla hazırlanan balon buketlerini renk ve kutlama konseptine göre incele.",
  },
  "unicorn-folyo-balonlar": {
    source: "Renkli ve zarif tasarımlarıyla unicorn (tek boynuzlu at) figürlü folyo balon çeşitleri. Unicorn temalı doğum günü partileri, çocuk kutlamaları ve konsept süslemeler için eğlenceli seçenekler.",
    summary: "Unicorn (tek boynuzlu at) temalı doğum günü partileri ve çocuk kutlamaları için figürlü folyo balonları incele.",
  },
  "yaris-temali-folyo-balonlar": {
    source: "Yarış arabası, motosiklet, yarış kaskı ve damalı bayrak figürlü folyo balon çeşitleri. Yarış ve hız temalı doğum günü partileri ve özel gün süslemeleri için eğlenceli tasarımlar.",
    summary: "Yarış arabası, motosiklet, yarış kaskı ve damalı bayrak figürlü folyo balonları hız temalı kutlamalar için incele.",
  },
};

function normalize(value: string | undefined) {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function concise(value: string, max: number) {
  if (value.length <= max) return value;
  const complete = value.slice(0, max).match(/^.*[.!?](?=\s|$)/)?.[0];
  if (complete && complete.length >= Math.floor(max * 0.65)) return complete;
  const part = value.slice(0, max - 1);
  const boundary = part.lastIndexOf(" ");
  return (boundary >= Math.floor(max * 0.65) ? part.slice(0, boundary) : part)
    .trimEnd().replace(/[,;:]+$/, "") + "…";
}

export function getProductSeo(product: Pick<Product,
  "slug" | "name" | "shortDescription" | "description" | "images"
>) {
  const name = normalize(product.name);
  const short = normalize(product.shortDescription);
  const full = normalize(product.description);
  const reviewed = Object.hasOwn(reviewedSummaries, product.slug)
    ? reviewedSummaries[product.slug] : undefined;
  const source = reviewed?.source === short
    ? reviewed.summary
    : short.length < 60 && full.length > short.length
      ? full
      : short || full || name;
  const excerpt = concise(source, META_LIMIT);
  const sentence = /[.!?…]$/.test(excerpt) || excerpt.length === META_LIMIT
    ? excerpt : excerpt + ".";
  const description = sentence.length + localSuffix.length <= META_LIMIT
    ? sentence + localSuffix : sentence;
  const cover = product.images?.[0];
  // Use the real public photo, never a generated illustration or image optimizer.
  const image = cover && /^https:\/\//i.test(cover.src)
    ? { url: cover.src, alt: normalize(cover.alt) || name + " görseli" }
    : undefined;
  return { title: name + " – Gemlik", description, image };
}

function altKey(value: string | undefined) {
  return normalize(value).toLocaleLowerCase("tr-TR");
}

export function improveProductImageAlts(
  images: readonly ContentImage[],
  product: Pick<Product, "slug" | "name">,
): ContentImage[] {
  const counts = new Map<string, number>();
  for (const image of images) {
    const key = altKey(image.alt);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const name = normalize(product.name);
  const slug = altKey(product.slug);
  return images.map((image) => {
    const original = normalize(image.alt);
    const key = altKey(original);
    const caption = normalize(image.caption);
    const slugText = key === slug || key.startsWith(slug + " ");
    const generic = !key || /^(görsel|fotoğraf|resim|ürün|image|photo)(\s+\d+)?$/.test(key)
      || key === altKey(name) || key.replace(/\s+(görseli|fotoğrafı)(\s+\d+)?$/, "") === altKey(name);
    const repeated = (counts.get(key) ?? 0) > 1;
    const captionKey = altKey(caption);
    const usableCaption = caption.length > 0 && caption.length <= 180
      && captionKey !== key && captionKey !== slug
      && !/^(görsel|fotoğraf|resim|ürün|image|photo)(\s+\d+)?$/.test(captionKey);
    const alt = (generic || slugText || repeated) && usableCaption
      ? caption
      : !original || slugText || /^(görsel|fotoğraf|resim|ürün|image|photo)(\s+\d+)?$/.test(key)
        ? name + " görseli"
        : original;
    return { ...image, alt };
  });
}

// Public CMS categories only; prefer the most specific assigned category.
// Ties keep the legacy primary if it is equally specific, then stable CMS order.
export function resolveProductCategories(
  product: Pick<Product, "categorySlug" | "categorySlugs">,
  categories: readonly Category[],
) {
  const slugs = new Set([product.categorySlug, ...(product.categorySlugs ?? [])]);
  const assigned = categories.filter((category) => slugs.has(category.slug));
  const depth = (category: Category) => category.level ?? (category.parentSlug ? 2 : 1);
  return [...assigned].sort((a, b) =>
    depth(b) - depth(a)
      || Number(b.slug === product.categorySlug) - Number(a.slug === product.categorySlug)
      || a.sortOrder - b.sortOrder
      || a.slug.localeCompare(b.slug),
  );
}
