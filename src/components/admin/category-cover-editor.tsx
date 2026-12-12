"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { setCategoryCover, uploadCategoryCover, validateCategoryCover } from "@/lib/category-cover-upload";
import { createClient } from "@/lib/supabase/client";
import { ExistingImageCropButton, useNewImageCrop } from "@/components/admin/cms-crop-dialog";
import type { CropDraft } from "@/lib/cms-crop-profiles";

type Cover = { id: string; storage_path: string; alt_text: string };

export function CategoryCoverEditor({
  categoryId,
  categoryName,
  cover,
}: {
  categoryId: string;
  categoryName: string;
  cover: Cover | null;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const fileInput = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const pendingRef = useRef(false);
  const choosingRef = useRef(false);
  const crop = useNewImageCrop("category");
  const [drafts, setDrafts] = useState<CropDraft[]>([]);
  const [choosing, setChoosing] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [alt, setAlt] = useState(cover?.alt_text ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  function choose(next?: File) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setPreview(null);
    setFile(null);
    setDrafts([]);
    setMessage("");
    setFailed(false);
    if (!next) return;
    try {
      validateCategoryCover(next);
      const url = URL.createObjectURL(next);
      previewRef.current = url;
      setPreview(url);
      setFile(next);
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : "Görsel seçilemedi.");
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function chooseWithCrop(next?: File) {
    if (choosingRef.current || pendingRef.current) return;
    choose();
    if (!next) return;
    choosingRef.current = true;
    setChoosing(true);
    try {
      validateCategoryCover(next);
      const result = await crop.choose(next);
      if (result === null) { if (fileInput.current) fileInput.current.value = ""; return; }
      choose(next);
      setDrafts(result);
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : "Görsel seçilemedi.");
      if (fileInput.current) fileInput.current.value = "";
    } finally {
      choosingRef.current = false;
      setChoosing(false);
    }
  }

  async function save(remove = false) {
    if (pendingRef.current || choosingRef.current || (!remove && !file)) return;
    pendingRef.current = true;
    setBusy(true);
    setMessage("");
    setFailed(false);
    try {
      if (remove) {
        await setCategoryCover(supabase, categoryId, cover?.id ?? null, null);
      } else if (file) {
        await uploadCategoryCover(supabase, categoryId, cover?.id ?? null, file, alt.trim() || categoryName + " kategori görseli", drafts);
      }
      // Keep the form disabled until the refreshed server props remount this editor.
      router.refresh();
      setMessage(remove ? "Kapak kaldırıldı." : "Kapak görseli kaydedildi.");
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : "Kapak kaydedilemedi.");
      pendingRef.current = false;
      setBusy(false);
      router.refresh();
    }
  }

  const existingUrl = cover
    ? supabase.storage.from("cms-media").getPublicUrl(cover.storage_path).data.publicUrl
    : null;
  const imageUrl = preview ?? existingUrl;

  return (
    <section className="rounded-[2rem] border border-border bg-white p-6 shadow-soft sm:p-8">
      {crop.dialog}
      <h2 className="text-xl font-extrabold">Kategori kapak görseli</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Ana kategori kartı ve kategori detay sayfasında kullanılır. Kapak yoksa mevcut çizim gösterilir.
      </p>
      <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,16rem)_1fr]">
        <div
          role={imageUrl ? "img" : undefined}
          aria-label={imageUrl ? (preview ? alt.trim() || categoryName : cover?.alt_text || categoryName) : undefined}
          className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-card border border-border bg-surface-muted bg-contain bg-center bg-no-repeat text-sm text-muted"
          style={imageUrl ? { backgroundImage: 'url("' + imageUrl + '")' } : undefined}
        >
          {!imageUrl ? "Kapak görseli yok" : null}
        </div>
        <div className="space-y-4">
          <label className="block text-sm font-extrabold">
            {cover ? "Yeni görsel seç" : "Görsel seç"}
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={busy || choosing}
              onChange={(event) => void chooseWithCrop(event.target.files?.[0])}
              className="mt-2 block w-full text-sm"
            />
          </label>
          <p className="text-xs text-muted">En fazla 8 MB. Görsel otomatik olarak üç WebP boyutuna dönüştürülür.</p>
          <label className="block text-sm font-extrabold">
            Yeni görselin alt metni
            <input
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              disabled={busy || choosing || !file}
              maxLength={250}
              placeholder={categoryName + " kategori görseli"}
              className="mt-2 min-h-11 w-full rounded-control border border-border px-3 font-normal disabled:bg-surface-muted"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={busy || choosing || !file} onClick={() => void save()} className="min-h-11 rounded-control bg-primary px-4 font-extrabold text-white hover:bg-primary-hover disabled:opacity-50">
              {busy ? "İşleniyor…" : "Görseli Kaydet"}
            </button>
            {cover ? <ExistingImageCropButton mediaId={cover.id} storagePath={cover.storage_path} family="category" disabled={busy || choosing || Boolean(file)} /> : null}
            {cover ? (
              <button type="button" disabled={busy || choosing} onClick={() => void save(true)} className="min-h-11 rounded-control border border-border px-4 font-extrabold disabled:opacity-50">
                Kapağı Kaldır
              </button>
            ) : null}
            {file ? (
              <button type="button" disabled={busy || choosing} onClick={() => { choose(); if (fileInput.current) fileInput.current.value = ""; }} className="min-h-11 rounded-control border border-border px-4 font-extrabold disabled:opacity-50">
                Seçimi İptal Et
              </button>
            ) : null}
          </div>
          <p className="text-xs leading-5 text-muted">Değiştirilen veya kaldırılan eski dosya, güvenlik için depoda korunur.</p>
          {message ? <p role={failed ? "alert" : "status"} className={failed ? "text-sm font-semibold text-red-800" : "text-sm font-semibold text-emerald-800"}>{message}</p> : null}
        </div>
      </div>
    </section>
  );
}
