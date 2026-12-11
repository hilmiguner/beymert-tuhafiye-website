import { siteConfig } from "@/config/site";
import { buildStoreStructuredData, buildWebsiteStructuredData, serializeStructuredData } from "@/lib/business-structured-data";
import { absoluteUrl } from "@/lib/seo";
import { directionsHref, type StoreSettings } from "@/lib/store-settings";

export function StructuredData({ settings }: { settings: StoreSettings }) {
  const data = buildStoreStructuredData(settings, {
    origin: absoluteUrl("/"),
    mapUrl: directionsHref(settings),
    locality: siteConfig.locality,
  });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(data) }} />;
}

// Google uses the root homepage WebSite entity for site-name signals.
export function WebsiteStructuredData({ settings }: { settings: StoreSettings }) {
  const data = buildWebsiteStructuredData(settings, absoluteUrl("/"));
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(data) }} />;
}
