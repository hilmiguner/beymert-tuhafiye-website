import type { SupabaseClient } from "@supabase/supabase-js";
import { cropContexts, cropViewports, cropForSource, readPublicImageCrops, type ImageCropRow, type CropContext, type CropViewport } from "@/lib/cms-image-crops";
import type { PublicImageCrop } from "@/lib/public-image-crop-layout";
import type { Database } from "@/types/database";

type Client = SupabaseClient<Database>;
type Index = Map<string, ImageCropRow[]>;

export async function loadPublicCropIndex(client: Client, mediaIds: readonly string[]): Promise<Index> {
  const index: Index = new Map();
  try {
    for (const row of await readPublicImageCrops(client, mediaIds)) {
      const current = index.get(row.media_id) ?? [];
      current.push(row);
      index.set(row.media_id, current);
    }
  } catch {
    // The published catalogue is authoritative even if optional crop metadata is unavailable.
    console.warn("CMS image crop metadata could not be read; retaining original image rendering.");
  }
  return index;
}

export function publicCropsFor(index: Index, mediaId: string, path: string, width: number | null, height: number | null,
  family: "product" | "category" | "concept" | "gallery"): readonly PublicImageCrop[] | undefined {
  const crops: PublicImageCrop[] = [];
  for (const row of index.get(mediaId) ?? []) {
    const context = row.context as CropContext;
    const viewport = row.viewport as CropViewport;
    if (!context.startsWith(family + "-") || !cropContexts.includes(context) || !cropViewports.includes(viewport)) continue;
    const selection = cropForSource(row, { mediaId, context, viewport },
      { path, width: width ?? row.source_width, height: height ?? row.source_height });
    if (!selection) continue;
    crops.push({ context, viewport, sourceWidth: selection.frame.sourceWidth, sourceHeight: selection.frame.sourceHeight, rect: selection.rect });
  }
  return crops.length ? crops : undefined;
}
