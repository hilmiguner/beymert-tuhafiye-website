import { cache } from "react";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { cropContexts, cropViewports, cropForSource, isCropSchemaUnavailable, type ImageCropRow, type CropContext, type CropViewport } from "@/lib/cms-image-crops";
import type { PublicImageCrop } from "@/lib/public-image-crop-layout";
type Index = Map<string, ImageCropRow[]>;

/** One request-scoped index for all catalogue adapters. Only RLS-visible rows
 * are fetched, with deterministic pagination below PostgREST's row limit. */
export const loadPublicCropIndex = cache(async (): Promise<Index> => {
  const index: Index = new Map();
  const client = createPublicSupabaseClient();
  if (!client) return index;
  try {
    const pageSize = 500;
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await client.from("cms_image_crops").select("*")
        .order("media_id").order("context").order("viewport").range(offset, offset + pageSize - 1);
      if (isCropSchemaUnavailable(error)) return new Map();
      if (error) throw error;
      const rows = data ?? [];
      for (const row of rows) {
        const current = index.get(row.media_id) ?? [];
        current.push(row);
        index.set(row.media_id, current);
      }
      if (rows.length < pageSize) break;
    }
    return index;
  } catch {
    // The published catalogue is authoritative even if optional crop metadata is unavailable.
    console.warn("CMS image crop metadata could not be read; retaining original image rendering.");
    return new Map();
  }
});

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
