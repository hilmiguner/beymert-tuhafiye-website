import type { StoreSettings } from "@/lib/store-settings";

type Identity = {
  origin: string;
  mapUrl: string;
  locality: { city: string; region: string; country: string };
};

function normalize(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function distinctName(name: string, alternative: string) {
  const value = normalize(alternative);
  return value && value.toLocaleLowerCase("tr-TR") !== normalize(name).toLocaleLowerCase("tr-TR")
    ? { alternateName: value }
    : {};
}

export function turkishTelephone(value: string) {
  const phone = value.replace(/[\s().-]/g, "");
  const match = phone.match(/^(?:\+90|0090|90|0)?([1-9]\d{9})$/);
  return match ? "+90" + match[1] : undefined;
}

export function structuredStreetAddress(value: string, locality: Identity["locality"]) {
  const address = normalize(value).replace(/\s*\/\s*/g, "/");
  const suffix = locality.city + "/" + locality.region;
  const street = address.toLocaleLowerCase("tr-TR").endsWith(suffix.toLocaleLowerCase("tr-TR"))
    ? address.slice(0, -suffix.length).replace(/[\s,]+$/, "")
    : address;
  return /\d/.test(street) ? street : undefined;
}

export function parseHoursRange(value: string) {
  const match = normalize(value).match(/^(\d{1,2}):(\d{2})\s*[-–—]\s*(\d{1,2}):(\d{2})$/);
  if (!match) return undefined;
  const [, oh, om, ch, cm] = match;
  if (Number(oh) > 23 || Number(ch) > 23 || Number(om) > 59 || Number(cm) > 59) return undefined;
  const opens = oh.padStart(2, "0") + ":" + om;
  const closes = ch.padStart(2, "0") + ":" + cm;
  return opens === closes ? undefined : { opens, closes };
}

export function businessOpeningHours(hours: StoreSettings["openingHours"]) {
  const weekdayLabel = normalize(hours.weekdayLabel).toLocaleLowerCase("tr-TR").replace(/\s*[-–—]\s*/g, "-");
  const sundayLabel = normalize(hours.sundayLabel).toLocaleLowerCase("tr-TR");
  const weekday = weekdayLabel === "pazartesi-cumartesi" ? parseHoursRange(hours.weekdayHours) : undefined;
  const sunday = sundayLabel === "pazar" ? parseHoursRange(hours.sundayHours) : undefined;
  return [
    ...(weekday ? [{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      ...weekday,
    }] : []),
    ...(sunday ? [{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Sunday",
      ...sunday,
    }] : []),
  ];
}

function socialProfiles(settings: StoreSettings) {
  const urls = [settings.socialLinks.facebook, settings.socialLinks.instagram].flatMap((value) => {
    try {
      const url = new URL(value.trim());
      if (url.protocol !== "https:" || url.username || url.password || url.pathname === "/") return [];
      return [url.href];
    } catch {
      return [];
    }
  });
  return [...new Set(urls)];
}

export function buildStoreStructuredData(settings: StoreSettings, identity: Identity) {
  const { origin, mapUrl, locality } = identity;
  const streetAddress = structuredStreetAddress(settings.address, locality);
  const telephone = turkishTelephone(settings.phoneDisplay);
  const sameAs = socialProfiles(settings);
  const openingHoursSpecification = businessOpeningHours(settings.openingHours);
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": origin + "#business",
    name: normalize(settings.siteName),
    ...distinctName(settings.siteName, settings.shortName),
    description: "Gemlik’te balon, parti malzemeleri, hediye paketleme, tül ve kurdele ürünleri için yerel mağaza.",
    url: origin,
    ...(telephone ? { telephone } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    hasMap: mapUrl,
    address: {
      "@type": "PostalAddress",
      ...(streetAddress ? { streetAddress } : {}),
      addressLocality: locality.city,
      addressRegion: locality.region,
      addressCountry: locality.country,
    },
    areaServed: { "@type": "City", name: locality.city },
    ...(openingHoursSpecification.length ? { openingHoursSpecification } : {}),
    knowsAbout: ["Parti malzemeleri", "Helyumlu balon", "Doğum günü malzemeleri", "Folyo balon", "Hediye paketleme", "Tuhafiye", "Tül", "Kurdele"],
  };
}

export function buildWebsiteStructuredData(settings: Pick<StoreSettings, "siteName" | "shortName">, origin: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": origin + "#website",
    url: origin,
    name: normalize(settings.shortName),
    ...distinctName(settings.shortName, settings.siteName),
    inLanguage: "tr-TR",
    publisher: { "@id": origin + "#business" },
  };
}

export function serializeStructuredData(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
