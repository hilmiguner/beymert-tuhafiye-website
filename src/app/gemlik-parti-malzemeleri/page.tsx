import type { Metadata } from "next";

import { LocalLandingPage } from "@/components/sections/local-landing-page";
import { localGuides } from "@/lib/local-guide-content";
import { buildPageMetadata } from "@/lib/seo";

const guideKey = "gemlik-parti-malzemeleri" as const;
const guide = localGuides[guideKey];

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/${guideKey}`,
  });
}

export default function LocalPage() {
  return <LocalLandingPage guideKey={guideKey} />;
}
