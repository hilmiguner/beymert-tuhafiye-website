"use client";

import type { createClient } from "@/lib/supabase/client";
import { uploadCmsPhoto } from "@/lib/cms-image-upload";
import { saveNewImageCrops, verifyNewCropSchema } from "@/lib/cms-new-image-crops";
import type { CropDraft } from "@/lib/cms-crop-profiles";

type Client = ReturnType<typeof createClient>;

export function validateCategoryCover(file: File) {
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type) ||
      file.size === 0 || file.size > 8 * 1024 * 1024) {
    throw new Error("JPEG, PNG, WebP veya AVIF seçin. Dosya en fazla 8 MB olabilir.");
  }
}

// Compare-and-set prevents an older tab from overwriting a newer cover.
// Old media is deliberately retained; it may be referenced by another entity.
export async function setCategoryCover(
  supabase: Client,
  categoryId: string,
  expectedCoverId: string | null,
  nextCoverId: string | null,
) {
  let query = supabase.from("categories").update({ cover_media_id: nextCoverId }).eq("id", categoryId);
  query = expectedCoverId === null
    ? query.is("cover_media_id", null)
    : query.eq("cover_media_id", expectedCoverId);
  const { data, error } = await query.select("id").maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Kategori görseli başka bir oturumda değişmiş olabilir. Sayfayı yenileyin.");
}

export async function uploadCategoryCover(
  supabase: Client,
  categoryId: string,
  expectedCoverId: string | null,
  file: File,
  altText: string,
  drafts: readonly CropDraft[] = [],
) {
  validateCategoryCover(file);
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Oturum doğrulanamadı.");

  await verifyNewCropSchema(supabase, drafts);
  const uploaded = await uploadCmsPhoto(supabase, file, "categories/" + categoryId);
  // A fresh immutable path is never used for overwriting an existing image.
  // If metadata or linking fails, retain uploaded objects for safe reconciliation.
  // In particular, a lost network response must not delete a successfully linked cover.
  const { data: media, error } = await supabase.from("media_assets").insert({
    storage_path: uploaded.storagePath,
    alt_text: altText,
    mime_type: uploaded.mimeType,
    width: uploaded.width ?? null,
    height: uploaded.height ?? null,
    created_by: user.id,
  }).select("id").single();

  if (error || !media) throw new Error("Görsel kaydı doğrulanamadı. Mevcut kapak korunur; sayfayı yenileyip kontrol edin.");
  await saveNewImageCrops(supabase, media.id, uploaded, drafts);
  await setCategoryCover(supabase, categoryId, expectedCoverId, media.id);
}
