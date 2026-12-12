"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { removeCmsPhoto, uploadCmsPhoto } from "@/lib/cms-image-upload";
import { ExistingImageCropButton, useNewImageCrop } from "@/components/admin/cms-crop-dialog";
import { saveNewImageCrops, verifyNewCropSchema } from "@/lib/cms-new-image-crops";
import type { CropDraft } from "@/lib/cms-crop-profiles";

export type ProductMediaItem = {
  mediaId: string;
  storagePath: string;
  altText: string;
  caption: string;
  sortOrder: number;
  isCover: boolean;
};

const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const maxFileSize = 8 * 1024 * 1024;

export function ProductMediaManager({
  productId,
  productName,
  initialItems,
}: {
  productId: string;
  productName: string;
  initialItems: ProductMediaItem[];
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState(
    [...initialItems].sort((a, b) => a.sortOrder - b.sortOrder),
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const supabase = useMemo(() => createClient(), []);
  const crop = useNewImageCrop("product");
  const uploadLock = useRef(false);


  function publicUrl(path: string) {
    return supabase.storage.from("cms-media").getPublicUrl(path).data.publicUrl;
  }

  async function uploadFiles(files: FileList | null) {
    if (!files?.length || uploadLock.current || busy) return;

    const selected = Array.from(files);
    const invalid = selected.find(
      (file) => !allowedTypes.has(file.type) || file.size === 0 || file.size > maxFileSize,
    );

    if (invalid) {
      setMessage(
        "Yalnızca JPEG, PNG, WebP veya AVIF yükleyin. Her dosya en fazla 8 MB olabilir.",
      );
      return;
    }

    uploadLock.current = true;
    setBusy(true);
    setMessage(null);

    try {
      const pendingCrops: CropDraft[][] = [];
      for (const file of selected) {
        const drafts = await crop.choose(file);
        if (drafts === null) { setMessage("Yükleme iptal edildi. Hiçbir fotoğraf yüklenmedi."); return; }
        pendingCrops.push(drafts);
      }
      await verifyNewCropSchema(supabase, pendingCrops.flat());
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Oturum doğrulanamadı.");
      }

      let nextOrder =
        items.reduce((max, item) => Math.max(max, item.sortOrder), -1) + 1;
      let shouldSetCover = items.length === 0;
      const uploadedItems: ProductMediaItem[] = [];

      for (const [index, file] of selected.entries()) {
        const upload = await uploadCmsPhoto(supabase, file, `products/${productId}`);
        const path = upload.storagePath;

        const { data: asset, error: assetError } = await supabase
          .from("media_assets")
          .insert({
            storage_path: path,
            alt_text:
              selected.length === 1
                ? `${productName} görseli`
                : `${productName} görseli ${index + 1}`,
            mime_type: upload.mimeType,
            width: upload.width ?? null,
            height: upload.height ?? null,
            created_by: user.id,
          })
          .select("id")
          .single();

        if (assetError || !asset) {
          await removeCmsPhoto(supabase, path);
          throw assetError ?? new Error("Medya kaydı oluşturulamadı.");
        }

        await saveNewImageCrops(supabase, asset.id, upload, pendingCrops[index]);

        const { error: relationError } = await supabase
          .from("product_media")
          .insert({
            product_id: productId,
            media_id: asset.id,
            sort_order: nextOrder,
            is_cover: shouldSetCover,
            caption: "",
          });

        if (relationError) {
          await supabase.from("media_assets").delete().eq("id", asset.id);
          await removeCmsPhoto(supabase, path);
          throw relationError;
        }

        uploadedItems.push({
          mediaId: asset.id,
          storagePath: path,
          altText:
            selected.length === 1
              ? `${productName} görseli`
              : `${productName} görseli ${index + 1}`,
          caption: "",
          sortOrder: nextOrder,
          isCover: shouldSetCover,
        });

        nextOrder += 1;
        shouldSetCover = false;
      }

      setItems((current) =>
        [...current, ...uploadedItems].sort(
          (a, b) => a.sortOrder - b.sortOrder,
        ),
      );
      setMessage("Fotoğraflar yüklendi.");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Fotoğraflar yüklenemedi.",
      );
    } finally {
      if (inputRef.current) inputRef.current.value = "";
      uploadLock.current = false;
      setBusy(false);
    }
  }

  async function persistOrder(nextItems: ProductMediaItem[]) {
    const rows = nextItems.map((item, index) => ({
      product_id: productId,
      media_id: item.mediaId,
      sort_order: index,
      is_cover: item.isCover,
      caption: item.caption,
    }));

    const { error } = await supabase.from("product_media").upsert(rows);
    if (error) throw error;

    setItems(nextItems.map((item, index) => ({ ...item, sortOrder: index })));
    router.refresh();
  }

  async function move(mediaId: string, direction: -1 | 1) {
    const currentIndex = items.findIndex((item) => item.mediaId === mediaId);
    const targetIndex = currentIndex + direction;
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= items.length) {
      return;
    }

    setBusy(true);
    setMessage(null);

    try {
      const next = [...items];
      [next[currentIndex], next[targetIndex]] = [
        next[targetIndex],
        next[currentIndex],
      ];
      await persistOrder(next);
    } catch {
      setMessage("Fotoğraf sırası güncellenemedi.");
    } finally {
      setBusy(false);
    }
  }

  async function saveCaption(mediaId: string) {
    const item = items.find((candidate) => candidate.mediaId === mediaId);
    if (!item) return;

    setBusy(true);
    setMessage(null);

    try {
      const { error } = await supabase
        .from("product_media")
        .update({ caption: item.caption.trim() })
        .eq("product_id", productId)
        .eq("media_id", mediaId);

      if (error) throw error;

      setItems((current) =>
        current.map((candidate) =>
          candidate.mediaId === mediaId
            ? { ...candidate, caption: candidate.caption.trim() }
            : candidate,
        ),
      );
      setMessage("Fotoğraf açıklaması kaydedildi.");
      router.refresh();
    } catch {
      setMessage("Fotoğraf açıklaması kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  }

  async function setCover(mediaId: string) {
    setBusy(true);
    setMessage(null);

    try {
      const { error } = await supabase.rpc("set_product_cover", {
        p_product_id: productId,
        p_media_id: mediaId,
      });
      if (error) throw error;

      setItems((current) =>
        current.map((item) => ({
          ...item,
          isCover: item.mediaId === mediaId,
        })),
      );
      router.refresh();
    } catch {
      setMessage("Kapak fotoğrafı değiştirilemedi.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: ProductMediaItem) {
    if (!window.confirm("Bu fotoğrafı üründen kalıcı olarak silmek istiyor musunuz?")) {
      return;
    }

    setBusy(true);
    setMessage(null);

    try {
      const remaining = items.filter((candidate) => candidate.mediaId !== item.mediaId);

      if (item.isCover && remaining.length > 0) {
        const { error: coverError } = await supabase.rpc("set_product_cover", {
          p_product_id: productId,
          p_media_id: remaining[0].mediaId,
        });
        if (coverError) throw coverError;
      }

      const { error: deleteError } = await supabase
        .from("media_assets")
        .delete()
        .eq("id", item.mediaId);
      if (deleteError) throw deleteError;

      await removeCmsPhoto(supabase, item.storagePath);

      const normalized = remaining.map((candidate, index) => ({
        ...candidate,
        isCover:
          item.isCover && remaining.length > 0
            ? candidate.mediaId === remaining[0].mediaId
            : candidate.isCover,
        sortOrder: index,
      }));

      if (normalized.length > 0) {
        await persistOrder(normalized);
      } else {
        setItems([]);
        router.refresh();
      }

      setMessage("Fotoğraf silindi.");
    } catch {
      setMessage("Fotoğraf silinemedi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {crop.dialog}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold">Ürün fotoğrafları</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Birden fazla fotoğraf yükleyebilir, sırasını değiştirebilir ve kapak
            görselini seçebilirsiniz. Renk eşleştirmeleri yukarıdaki
            Renk-seri kombinasyonlarını ayrıntılı yönet alanından yapılır.
          </p>
        </div>

        <label className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control border border-border bg-white px-5 font-extrabold transition hover:bg-surface-muted">
          {busy ? "İşleniyor…" : "+ Fotoğraf Yükle"}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            disabled={busy}
            onChange={(event) => void uploadFiles(event.target.files)}
            className="sr-only"
          />
        </label>
      </div>

      {message ? (
        <div className="mt-4 rounded-control bg-surface-muted p-3 text-sm font-semibold text-muted">
          {message}
        </div>
      ) : null}

      {items.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item, index) => (
            <article
              key={item.mediaId}
              className="overflow-hidden rounded-card border border-border bg-white"
            >
              <div
                role="img"
                aria-label={item.altText}
                className="aspect-[4/3] bg-contain bg-center bg-no-repeat"
                style={{ backgroundImage: `url("${publicUrl(item.storagePath)}")` }}
              />
              <div className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-extrabold text-muted">
                    Fotoğraf {index + 1}
                  </span>
                  {item.isCover ? (
                    <span className="rounded-pill bg-primary px-2.5 py-1 text-[0.65rem] font-extrabold text-white">
                      Kapak
                    </span>
                  ) : null}
                </div>

                <label className="mt-4 block">
                  <span className="mb-2 block text-xs font-extrabold text-muted">
                    Fotoğraf Açıklaması
                  </span>
                  <input
                    type="text"
                    value={item.caption}
                    onChange={(event) =>
                      setItems((current) =>
                        current.map((candidate) =>
                          candidate.mediaId === item.mediaId
                            ? { ...candidate, caption: event.target.value }
                            : candidate,
                        ),
                      )
                    }
                    placeholder="Örn. 18 inç veya Büyük Boy Fiyonk"
                    className="min-h-10 w-full rounded-control border border-border bg-white px-3 text-sm outline-none focus:border-primary"
                  />
                </label>

                <div className="mt-3 flex flex-wrap gap-2">
                  <ExistingImageCropButton mediaId={item.mediaId} storagePath={item.storagePath} family="product" disabled={busy} />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void saveCaption(item.mediaId)}
                    className="rounded-control border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-extrabold text-primary disabled:opacity-40"
                  >
                    Açıklamayı Kaydet
                  </button>
                  <button
                    type="button"
                    disabled={busy || index === 0}
                    onClick={() => void move(item.mediaId, -1)}
                    className="rounded-control border border-border px-3 py-2 text-xs font-extrabold disabled:opacity-40"
                  >
                    ← Önce
                  </button>
                  <button
                    type="button"
                    disabled={busy || index === items.length - 1}
                    onClick={() => void move(item.mediaId, 1)}
                    className="rounded-control border border-border px-3 py-2 text-xs font-extrabold disabled:opacity-40"
                  >
                    Sonra →
                  </button>
                  {!item.isCover ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void setCover(item.mediaId)}
                      className="rounded-control border border-border px-3 py-2 text-xs font-extrabold text-primary disabled:opacity-40"
                    >
                      Kapak Yap
                    </button>
                  ) : null}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void remove(item)}
                    className="rounded-control border border-red-200 px-3 py-2 text-xs font-extrabold text-red-700 disabled:opacity-40"
                  >
                    Sil
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-card border border-dashed border-border bg-surface-muted p-8 text-center">
          <p className="font-extrabold">Henüz ürün fotoğrafı yok.</p>
          <p className="mt-2 text-sm text-muted">
            İlk yüklenen fotoğraf otomatik olarak kapak görseli olur.
          </p>
        </div>
      )}
    </div>
  );
}
