import type { CropContext, CropViewport, CropSelection } from "@/lib/cms-image-crops";

export type CropFamily = "product" | "category" | "concept" | "gallery";
export type CropProfile = { context: CropContext; viewport: CropViewport; aspect: number; label: string };
export type CropDraft = { profile: CropProfile; selection: CropSelection };

// Reference previews reproduce the existing responsive layout at representative
// viewport widths. The public renderer must adapt to actual measured frame size.
const viewports = [
  { viewport: "mobile", width: 390, label: "Mobil · 390 px" },
  { viewport: "tablet", width: 768, label: "Tablet · 768 px" },
  { viewport: "desktop", width: 1440, label: "Masaüstü · 1440 px" },
] as const;

export function optimizedMasterSize(width: number, height: number) {
  const scale = Math.min(1, 2000 / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function galleryTileAspect(width: number, height: number) {
  const ratio = width / height;
  if (ratio >= 1.55) return 16 / 10;
  if (ratio >= 1.1) return 4 / 3;
  if (ratio <= 0.85) return 4 / 5;
  return 1;
}

export function cropProfiles(family: CropFamily, sourceWidth: number, sourceHeight: number): CropProfile[] {
  if (family === "gallery") return [
    { context: "gallery-tile", viewport: "default", aspect: galleryTileAspect(sourceWidth, sourceHeight), label: "Galeri kartı" },
    { context: "gallery-featured", viewport: "default", aspect: 1, label: "Ana sayfa galeri kartı" },
  ];
  return viewports.flatMap(({ viewport, width, label }) => {
    const gutter = Math.min(48, Math.max(20, width * 0.04));
    const container = Math.min(width, 1280) - 2 * gutter;
    const desktop = width >= 1024;
    const two = width >= 640;
    const grid = (columns: number, gap: number) => (container - (columns - 1) * gap) / columns;
    const frame = (context: CropContext, title: string, w: number, h: number): CropProfile =>
      ({ context, viewport, aspect: Math.max(1, w - 2) / h, label: title + " · " + label });
    if (family === "product") {
      const hero = desktop ? (container - 40) * 0.45 : container;
      const gallery = desktop ? (container - 32) * 0.64 : container;
      return [
        frame("product-card", "Ürün kartı", grid(desktop ? 4 : two ? 2 : 1, 20), 240),
        frame("product-hero", "Ürün ana görseli", hero, two ? 384 : 288),
        frame("product-gallery-primary", "Ürün galeri ilk fotoğraf", gallery, two ? 416 : 320),
        frame("product-gallery-secondary", "Ürün galeri diğer fotoğraflar", two ? (gallery - 16) / 2 : gallery, 256),
      ];
    }
    if (family === "category") return [
      frame("category-card", "Kategori kartı", grid(width >= 1280 ? 3 : width >= 768 ? 2 : 1, 24), 176),
      frame("category-detail", "Kategori detay", desktop ? (container - 40) * 0.85 / 1.85 : container, 176),
    ];
    return [
      frame("concept-card", "Konsept kartı", grid(desktop ? 4 : two ? 2 : 1, 20), 224),
      frame("concept-hero", "Konsept ana görseli", desktop ? (container - 40) * 0.9 / 1.9 : container, 224),
      frame("concept-gallery", "Konsept galeri", grid(width >= 768 ? 3 : 1, 16), 224),
    ];
  });
}

export function cropProfileKey(profile: Pick<CropProfile, "context" | "viewport">) {
  return profile.context + ":" + profile.viewport;
}
