"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { buildCropInsert } from "@/lib/cms-image-crops";
import { cropProfileKey, optimizedMasterSize, type CropDraft } from "@/lib/cms-crop-profiles";
import { normalizeCrop } from "@/lib/image-crop-geometry";
import type { Database } from "@/types/database";

type Client = SupabaseClient<Database>;
type Uploaded = { storagePath: string; width?: number; height?: number };

export async function verifyNewCropSchema(client: Client, drafts: readonly CropDraft[]) {
  if (!drafts.length) return;
  const { error } = await client.from("cms_image_crops").select("media_id").limit(1);
  if (error) throw new Error("Kırpma veritabanı hazır değil. Henüz fotoğraf yüklenmedi. " + error.message);
}

/** New media has no existing rows. Save all selected contexts in one atomic INSERT
 * before linking the asset to a product/category/concept/gallery. Never mutate files. */
export async function saveNewImageCrops(client: Client, mediaId: string, uploaded: Uploaded, drafts: readonly CropDraft[]) {
  if (!drafts.length) return;
  const { storagePath, width, height } = uploaded;
  if (!width || !height) throw new Error("Optimize edilmiş görsel boyutları doğrulanamadı.");
  if (new Set(drafts.map((draft) => cropProfileKey(draft.profile))).size !== drafts.length) {
    throw new Error("Tekrarlanan kırpma kullanım alanı.");
  }
  const records = drafts.map(({ profile, selection }) => {
    const expected = optimizedMasterSize(selection.frame.sourceWidth, selection.frame.sourceHeight);
    if (expected.width !== width || expected.height !== height || selection.frame.aspect !== profile.aspect) {
      throw new Error("Yüklenen görsel kırpma kaynağıyla eşleşmiyor.");
    }
    const frame = { sourceWidth: width, sourceHeight: height, aspect: profile.aspect };
    return buildCropInsert({ mediaId, context: profile.context, viewport: profile.viewport },
      { path: storagePath, width, height }, { frame, rect: normalizeCrop(frame, selection.rect) });
  });
  const { error } = await client.from("cms_image_crops").insert(records);
  if (error) throw new Error("Kırpma kaydedilemedi; görsel bağlanmadı. " + error.message);
}
