"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ImageCropEditor } from "@/components/admin/image-crop-editor";
import { cropProfiles, cropProfileKey, optimizedMasterSize, type CropFamily, type CropDraft } from "@/lib/cms-crop-profiles";
import { cropForSource, readImageCropContext, resetImageCrop, saveImageCrop, cropViewports, type CropViewport, type CropSource, type ImageCropRow } from "@/lib/cms-image-crops";
import { normalizeCrop, type CropRect } from "@/lib/image-crop-geometry";
import { selectPublicCrop, type PublicImageCrop } from "@/lib/public-image-crop-layout";
import { createClient } from "@/lib/supabase/client";

type Existing = { mediaId: string; storagePath: string };
type Input = { file: File; family: CropFamily } | { existing: Existing; family: CropFamily };
type Loaded = { url: string; width: number; height: number };
const formats = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) return String(error.message);
  return "Görsel kırpma işlemi tamamlanamadı.";
}

function CropDialog({ input, onDone }: { input: Input; onDone: (drafts: CropDraft[] | null) => void }) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const locked = useRef(false);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [profileId, setProfileId] = useState("");
  const [preferredViewport] = useState(() => typeof window === "undefined" ? "desktop" : window.innerWidth >= 1024 ? "desktop" : window.innerWidth >= 640 ? "tablet" : "mobile");
  const [rect, setRect] = useState<CropRect | null>(null);
  const [saved, setSaved] = useState<ImageCropRow | null>(null);
  const [inherited, setInherited] = useState(false);
  const [readKey, setReadKey] = useState("");
  const [drafts, setDrafts] = useState<CropDraft[]>([]);
  const existing = "existing" in input ? input.existing : null;
  const file = "file" in input ? input.file : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;
    async function load() {
      try {
        let blob: Blob;
        if (file) {
          if (!formats.has(file.type) || file.size === 0 || file.size > 8 * 1024 * 1024) {
            throw new Error("JPEG, PNG, WebP veya AVIF seçin. Dosya en fazla 8 MB olabilir.");
          }
          blob = file;
        } else if (existing) {
          const { data, error: downloadError } = await supabase.storage.from("cms-media").download(existing.storagePath);
          if (downloadError || !data) throw downloadError ?? new Error("Mevcut fotoğraf okunamadı.");
          blob = data;
        } else {
          throw new Error("Görsel kaynağı bulunamadı.");
        }
        if (cancelled) return;
        const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
        const width = bitmap.width, height = bitmap.height;
        bitmap.close();
        if (width < 1 || height < 1 || width * height > 36_000_000) {
          throw new Error("Görsel boyutu geçersiz veya 36 megapiksel sınırını aşıyor.");
        }
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        const img = new Image();
        img.src = objectUrl;
        await img.decode();
        if (img.naturalWidth !== width || img.naturalHeight !== height) {
          throw new Error("Görsel yönü doğrulanamadı. Güncel bir tarayıcı ile tekrar deneyin.");
        }
        if (!cancelled) setLoaded({ url: objectUrl, width, height });
      } catch (e) {
        if (!cancelled) setError(errorMessage(e));
      }
    }
    void load();
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [existing, file, supabase]);

  const profiles = useMemo(() => {
    if (!loaded) return [];
    const size = file ? optimizedMasterSize(loaded.width, loaded.height) : loaded;
    return cropProfiles(input.family, size.width, size.height);
  }, [input.family, loaded, file]);
  const preferredContext = input.family === "product" ? "product-hero" : input.family === "category" ? "category-card" : input.family === "concept" ? "concept-hero" : "gallery-tile";
  const profile = profiles.find((candidate) => cropProfileKey(candidate) === profileId)
    ?? profiles.find((candidate) => candidate.context === preferredContext && candidate.viewport === preferredViewport)
    ?? profiles[0];
  const key = profile ? cropProfileKey(profile) : "";
  const frame = loaded && profile ? { sourceWidth: loaded.width, sourceHeight: loaded.height, aspect: profile.aspect } : null;
  const source: CropSource | null = existing && loaded ? { path: existing.storagePath, width: loaded.width, height: loaded.height } : null;

  useEffect(() => {
    if (!existing || !loaded || !profile) return;
    let cancelled = false;
    const currentKey = cropProfileKey(profile);
    void readImageCropContext(supabase, { mediaId: existing.mediaId, context: profile.context })
      .then((rows) => {
        if (cancelled) return;
        const exact = rows.find((row) => row.viewport === profile.viewport) ?? null;
        const source = { path: existing.storagePath, width: loaded.width, height: loaded.height };
        const candidates: PublicImageCrop[] = [];
        for (const row of rows) {
          const viewport = row.viewport as CropViewport;
          if (!cropViewports.includes(viewport)) continue;
          const selection = cropForSource(row, { mediaId: existing.mediaId, context: profile.context, viewport }, source);
          if (selection) candidates.push({ context: profile.context, viewport, sourceWidth: loaded.width, sourceHeight: loaded.height, rect: selection.rect });
        }
        const chosen = profile.viewport === "default"
          ? candidates.find((crop) => crop.viewport === "default")
          : selectPublicCrop(candidates, profile.context, profile.viewport);
        let preview: CropRect | null = null;
        if (chosen) {
          const r = chosen.rect;
          const ratio = profile.aspect * loaded.height / loaded.width;
          const width = Math.min(r.width, r.height * ratio);
          const height = width / ratio;
          preview = { x: r.x + (r.width - width) / 2, y: r.y + (r.height - height) / 2, width, height };
        }
        setSaved(exact);
        setInherited(Boolean(chosen && chosen.viewport !== profile.viewport));
        setRect(preview);
        setReadKey(currentKey);
      })
      .catch((e) => { if (!cancelled) setError(errorMessage(e)); });
    return () => { cancelled = true; };
  }, [existing, loaded, profile, supabase]);

  function selectProfile(next: string) {
    if (locked.current) return;
    setProfileId(next);
    setError("");
    setReadKey("");
    setSaved(null);
    setInherited(false);
    setRect(drafts.find((draft) => cropProfileKey(draft.profile) === next)?.selection.rect ?? null);
  }

  function applyDraft() {
    if (!profile || !frame) return;
    const selection = { frame, rect: normalizeCrop(frame, rect) };
    setDrafts((current) => [...current.filter((draft) => cropProfileKey(draft.profile) !== key), { profile, selection }]);
  }

  async function persist(reset = false) {
    if (!existing || !profile || !frame || !source || readKey !== key || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      const cropKey = { mediaId: existing.mediaId, context: profile.context, viewport: profile.viewport };
      if (reset) {
        if (saved) await resetImageCrop(supabase, cropKey, saved.revision);
      } else {
        await saveImageCrop(supabase, cropKey, source, { frame, rect: normalizeCrop(frame, rect) }, saved?.revision ?? null);
      }
      router.refresh();
      onDone([]);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  const waiting = Boolean(existing && readKey !== key);
  const applied = drafts.some((draft) => cropProfileKey(draft.profile) === key);

  return createPortal(
    <dialog ref={dialogRef} aria-labelledby="cms-crop-title" className="m-auto max-h-[92dvh] w-[min(94vw,48rem)] max-w-none overflow-auto rounded-card border border-border bg-white p-5 text-foreground shadow-lift backdrop:bg-black/65 sm:p-7"
      onCancel={(event) => { event.preventDefault(); if (!locked.current) onDone(null); }}>
      <h2 id="cms-crop-title" className="text-xl font-extrabold">Görseli kırp</h2>
      <p className="mt-2 text-sm text-muted">Kaynak fotoğraf korunur. Kullanım alanını seçin; oran kilitlidir. Ekran ölçüsü değişirse seçimin içinden merkez odaklı uyarlama yapılır. Diğer ekran profilleri varsa kaldırılan seçimin yerine kullanılabilir.</p>
      {error ? <p role="alert" className="mt-3 rounded-control bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p> : null}
      {!loaded ? <p className="mt-4 text-sm text-muted">{error ? "Görsel açılamadı." : "Görsel hazırlanıyor…"}</p> : null}
      {loaded && frame && profile ? (
        <div className="mt-4 space-y-4">
          <label className="block text-sm font-extrabold">Gösterim alanı
            <select value={key} onChange={(event) => selectProfile(event.target.value)} disabled={busy} className="mt-2 min-h-11 w-full rounded-control border border-border bg-white px-3">
              {profiles.map((option) => <option key={cropProfileKey(option)} value={cropProfileKey(option)}>{option.label}</option>)}
            </select>
          </label>
          {inherited && !waiting ? <p className="text-xs text-muted">Bu ekran için ayrı kayıt yok; diğer ekranın kırpması referans olarak gösteriliyor. Kaydederseniz bu ekran için ayrı seçim oluşturulur.</p> : null}
          {waiting ? <p className="text-sm text-muted">Kayıtlı kırpma okunuyor…</p> : (
            <ImageCropEditor key={key} source={loaded.url} frame={frame} value={rect} onChange={setRect} ratioLabel={profile.aspect.toFixed(3) + ":1"} disabled={busy} />
          )}
          {file ? (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={applyDraft} className="min-h-11 rounded-control border border-primary px-3 text-sm font-extrabold text-primary">{applied ? "Bu alanı güncelle" : "Bu alanı uygula"}</button>
              {applied ? <button type="button" onClick={() => setDrafts((current) => current.filter((draft) => cropProfileKey(draft.profile) !== key))} className="min-h-11 rounded-control border border-border px-3 text-sm font-extrabold">Bu alanı kaldır</button> : null}
              <p className="w-full text-sm text-muted">{drafts.length} kullanım alanı seçildi. Eklediğiniz alanlar yükleme ile kaydedilir.</p>
            </div>
          ) : null}
        </div>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-3 border-t border-border pt-4">
        {existing ? <>
          <button type="button" disabled={!frame || waiting || busy} onClick={() => void persist()} className="min-h-11 rounded-control bg-primary px-4 text-sm font-extrabold text-white disabled:opacity-40">Kırpmayı Kaydet</button>
          <button type="button" disabled={!saved || waiting || busy} onClick={() => void persist(true)} className="min-h-11 rounded-control border border-border px-4 text-sm font-extrabold disabled:opacity-40">Bu Ekranın Kırpmasını Kaldır</button>
        </> : <button type="button" disabled={!loaded} onClick={() => { if (profile && frame) onDone([...drafts.filter((draft) => cropProfileKey(draft.profile) !== key), { profile, selection: { frame, rect: normalizeCrop(frame, rect) } }]); }} className="min-h-11 rounded-control bg-primary px-4 text-sm font-extrabold text-white disabled:opacity-40">Kırpmayı Onayla</button>}
        {file && loaded ? <button type="button" onClick={() => onDone(drafts)} className="min-h-11 rounded-control border border-border px-4 text-sm font-extrabold">{drafts.length ? "Yalnız Eklenen Alanlarla Devam Et" : "Kırpmadan Devam Et"}</button> : null}
        <button type="button" disabled={busy} onClick={() => onDone(null)} className="min-h-11 rounded-control border border-border px-4 text-sm font-extrabold">İptal</button>
      </div>
    </dialog>, document.body,
  );
}

/** Sequential file dialogs resolve before any upload starts; cancellation aborts the batch. */
export function useNewImageCrop(family: CropFamily) {
  const [request, setRequest] = useState<{ file: File; id: number } | null>(null);
  const serial = useRef(0);
  const pending = useRef<((drafts: CropDraft[] | null) => void) | null>(null);
  useEffect(() => () => { pending.current?.(null); pending.current = null; }, []);
  function choose(file: File): Promise<CropDraft[] | null> {
    if (pending.current) return Promise.resolve(null);
    return new Promise((resolve) => { pending.current = resolve; setRequest({ file, id: ++serial.current }); });
  }
  function finish(drafts: CropDraft[] | null) {
    const resolve = pending.current;
    pending.current = null;
    setRequest(null);
    resolve?.(drafts);
  }
  return {
    choose,
    dialog: request ? <CropDialog key={request.id} input={{ file: request.file, family }} onDone={finish} /> : null,
  };
}

export function ExistingImageCropButton({ mediaId, storagePath, family, disabled }: Existing & { family: CropFamily; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const input = useMemo<Input>(() => ({ existing: { mediaId, storagePath }, family }), [mediaId, storagePath, family]);
  return <>
    <button type="button" disabled={disabled} onClick={() => setOpen(true)} className="min-h-9 rounded-control border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-extrabold text-primary disabled:opacity-40">Görseli Kırp</button>
    {open ? <CropDialog input={input} onDone={() => setOpen(false)} /> : null}
  </>;
}
