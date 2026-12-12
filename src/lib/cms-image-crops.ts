import type { SupabaseClient } from "@supabase/supabase-js";
import type { CropFrame, CropRect } from "@/lib/image-crop-geometry";
import type { Database } from "@/types/database";

export const cropContexts = [
  "product-card", "product-hero", "product-gallery-primary", "product-gallery-secondary",
  "category-card", "category-detail", "concept-card", "concept-hero", "concept-gallery",
  "gallery-tile", "gallery-featured",
] as const;
export const cropViewports = ["default", "mobile", "tablet", "desktop"] as const;
export type CropContext = typeof cropContexts[number];
export type CropViewport = typeof cropViewports[number];
export type CropKey = { mediaId: string; context: CropContext; viewport: CropViewport };
export type CropSource = { path: string; width: number; height: number };
export type CropSelection = { frame: CropFrame; rect: CropRect };
export type ImageCropRow = Database["public"]["Tables"]["cms_image_crops"]["Row"];
type Insert = Database["public"]["Tables"]["cms_image_crops"]["Insert"];
type Client = SupabaseClient<Database>;

const epsilon = 1e-9;

export function isCropSchemaUnavailable(error: { code?: string } | null): boolean {
  return error?.code === "42P01" || error?.code === "PGRST205";
}

/** Never normalize invalid writes silently; only geometry-valid selections may persist. */
export function buildCropInsert(key: CropKey, source: CropSource, selection: CropSelection): Insert {
  const { frame, rect } = selection;
  if (!key.mediaId || !cropContexts.includes(key.context) || !cropViewports.includes(key.viewport)) {
    throw new Error("Geçersiz kırpma kullanım alanı.");
  }
  if (!source.path || source.path.length > 1024 ||
    !Number.isInteger(source.width) || !Number.isInteger(source.height) ||
    source.width < 1 || source.height < 1 || source.width * source.height > 36_000_000 ||
    source.width !== frame.sourceWidth || source.height !== frame.sourceHeight) {
    throw new Error("Görsel kaynağı veya boyutları geçersiz.");
  }
  if (!Number.isFinite(frame.aspect) || frame.aspect < 0.05 || frame.aspect > 20 ||
    ![rect.x, rect.y, rect.width, rect.height].every(Number.isFinite) ||
    rect.x < -epsilon || rect.y < -epsilon || rect.width <= 0 || rect.height <= 0 ||
    rect.x + rect.width > 1 + epsilon || rect.y + rect.height > 1 + epsilon ||
    rect.width > 1 + epsilon || rect.height > 1 + epsilon) {
    throw new Error("Kırpma alanı görsel sınırları dışında.");
  }
  // Only correct floating-point noise at the edges; do not distort the selected ratio.
  const x = Math.max(0, rect.x), y = Math.max(0, rect.y);
  const width = Math.min(1, rect.width), height = Math.min(1, rect.height);
  const actualWidth = width * source.width;
  const expectedWidth = frame.aspect * height * source.height;
  if (Math.abs(actualWidth - expectedWidth) > Math.max(actualWidth, expectedWidth) * 0.000001) {
    throw new Error("Kırpma alanı çerçeve oranıyla eşleşmiyor.");
  }
  return {
    media_id: key.mediaId, context: key.context, viewport: key.viewport,
    source_path: source.path, source_width: source.width, source_height: source.height,
    frame_aspect: frame.aspect, x, y, width, height,
  };
}

/** A stored crop is usable only for the same source and exact requested display context. */
export function cropForSource(row: ImageCropRow | null, key: CropKey, source: CropSource): CropSelection | null {
  if (!row || row.media_id !== key.mediaId || row.context !== key.context ||
    row.viewport !== key.viewport || row.source_path !== source.path ||
    row.source_width !== source.width || row.source_height !== source.height) return null;
  const selection = {
    frame: { sourceWidth: row.source_width, sourceHeight: row.source_height, aspect: row.frame_aspect },
    rect: { x: row.x, y: row.y, width: row.width, height: row.height },
  };
  try {
    buildCropInsert(key, source, selection);
    return selection;
  } catch {
    return null;
  }
}

function conflict(): never {
  throw new Error("Kırpma başka bir oturumda değiştirildi. Yeniden açıp güncel durumu kontrol edin.");
}

/** Admin reads include stale-source records so the editor can safely replace or reset them. */
export async function readImageCrop(client: Client, key: CropKey): Promise<ImageCropRow | null> {
  const { data, error } = await client.from("cms_image_crops").select("*")
    .eq("media_id", key.mediaId).eq("context", key.context).eq("viewport", key.viewport).maybeSingle();
  if (error) throw error;
  return data;
}

/** Read all device profiles for an existing display context, including stale rows
 * for revision-guarded replacement. Admin RLS still controls the read. */
export async function readImageCropContext(client: Client, key: Pick<CropKey, "mediaId" | "context">): Promise<ImageCropRow[]> {
  const { data, error } = await client.from("cms_image_crops").select("*")
    .eq("media_id", key.mediaId).eq("context", key.context);
  if (error) throw error;
  return data ?? [];
}

/** CAS: insert if absent; otherwise update only the revision the operator actually opened. */
export async function saveImageCrop(client: Client, key: CropKey, source: CropSource,
  selection: CropSelection, expectedRevision: string | null): Promise<ImageCropRow> {
  const record = buildCropInsert(key, source, selection);
  if (expectedRevision === null) {
    const { data, error } = await client.from("cms_image_crops").insert(record).select("*").single();
    if (error?.code === "23505") conflict();
    if (error) throw error;
    if (!data) conflict();
    return data;
  }
  const { data, error } = await client.from("cms_image_crops").update(record)
    .eq("media_id", key.mediaId).eq("context", key.context).eq("viewport", key.viewport)
    .eq("revision", expectedRevision).select("*").maybeSingle();
  if (error) throw error;
  if (!data) conflict();
  return data;
}

/** Reset only crop metadata, never the source, derivatives, cover or relations. */
export async function resetImageCrop(client: Client, key: CropKey, expectedRevision: string): Promise<void> {
  const { data, error } = await client.from("cms_image_crops").delete()
    .eq("media_id", key.mediaId).eq("context", key.context).eq("viewport", key.viewport)
    .eq("revision", expectedRevision).select("revision").maybeSingle();
  if (error) throw error;
  if (!data) conflict();
}

/** Bounded, optional public lookup; preserve unmodified catalogue during schema rollout. */
export async function readPublicImageCrops(client: Client, mediaIds: readonly string[]): Promise<ImageCropRow[]> {
  const ids = [...new Set(mediaIds.filter(Boolean))];
  const rows: ImageCropRow[] = [];
  for (let start = 0; start < ids.length; start += 20) {
    const group = ids.slice(start, start + 20);
    const { data, error } = await client.from("cms_image_crops").select("*").in("media_id", group);
    if (isCropSchemaUnavailable(error)) return [];
    if (error) throw error;
    rows.push(...(data ?? []));
  }
  return rows;
}
