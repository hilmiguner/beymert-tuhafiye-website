"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import {
  centeredCrop, cropFraction, moveCrop, normalizeCrop, resizeCrop,
  type CropCorner, type CropFrame, type CropPoint, type CropRect,
} from "@/lib/image-crop-geometry";

const corners: { corner: CropCorner; className: string; label: string }[] = [
  { corner: "nw", className: "-left-2 -top-2 cursor-nwse-resize", label: "Sol üst" },
  { corner: "ne", className: "-right-2 -top-2 cursor-nesw-resize", label: "Sağ üst" },
  { corner: "sw", className: "-bottom-2 -left-2 cursor-nesw-resize", label: "Sol alt" },
  { corner: "se", className: "-bottom-2 -right-2 cursor-nwse-resize", label: "Sağ alt" },
];

type Drag = { pointerId: number; start: CropPoint; rect: CropRect; corner?: CropCorner };

type Props = {
  /** A decoded, orientation-corrected source; the parent owns URL lifetime. */
  source: string;
  frame: CropFrame;
  value: CropRect | null;
  onChange: (value: CropRect | null) => void;
  ratioLabel: string;
  disabled?: boolean;
};

/** Controlled editor: no uploads, mutations, or automatic persistence. */
export function ImageCropEditor({ source, frame, value, onChange, ratioLabel, disabled = false }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const rect = normalizeCrop(frame, value);

  function point(event: PointerEvent): CropPoint | null {
    const box = stage.current?.getBoundingClientRect();
    if (!box || box.width === 0 || box.height === 0) return null;
    return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
  }

  function begin(event: PointerEvent<HTMLElement>, corner?: CropCorner) {
    if (disabled || event.button !== 0 || !event.isPrimary || drag.current) return;
    const start = point(event);
    if (!start) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, start, rect, corner };
  }

  function update(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (disabled || !active || active.pointerId !== event.pointerId) return;
    const next = point(event);
    if (!next) return;
    const delta = { x: next.x - active.start.x, y: next.y - active.start.y };
    onChange(active.corner ? resizeCrop(frame, active.rect, active.corner, delta) : moveCrop(frame, active.rect, delta));
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId === event.pointerId) drag.current = null;
  }

  function keyMove(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled || event.target !== event.currentTarget) return;
    const step = event.shiftKey ? 0.05 : 0.01;
    const deltas: Record<string, CropPoint> = {
      ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step },
    };
    const delta = deltas[event.key];
    if (delta) {
      event.preventDefault();
      onChange(moveCrop(frame, rect, delta));
    }
  }

  const selectionStyle = {
    left: rect.x * 100 + "%", top: rect.y * 100 + "%",
    width: rect.width * 100 + "%", height: rect.height * 100 + "%",
  };

  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-muted">Sabit çerçeve oranı: {ratioLabel}. Alanı sürükleyin veya köşelerinden boyutlandırın.</p>
      <div
        ref={stage}
        className="relative mx-auto overflow-hidden rounded-control bg-black select-none"
        style={{ width: `min(100%, ${55 * frame.sourceWidth / frame.sourceHeight}vh)`, aspectRatio: frame.sourceWidth / frame.sourceHeight, touchAction: "none" }}
        onPointerMove={update}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      >
        {/* Local object URLs and the original editor source are deliberately not optimized by Next. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={source} alt="" draggable={false} className="pointer-events-none absolute inset-0 size-full" />
        <div
          role="group"
          aria-label="Kırpma alanı; ok tuşlarıyla taşıyabilirsiniz"
          tabIndex={disabled ? -1 : 0}
          onKeyDown={keyMove}
          onPointerDown={(event) => begin(event)}
          className="absolute cursor-move border-2 border-white outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
          style={{ ...selectionStyle, boxShadow: "0 0 0 200vmax rgba(0,0,0,0.55)", touchAction: "none" }}
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
            {Array.from({ length: 9 }, (_, index) => (
              <span key={index} className={`${index % 3 !== 2 ? "border-r" : ""} ${index < 6 ? "border-b" : ""} border-white/75`} />
            ))}
          </div>
          {corners.map(({ corner, className, label }) => (
            <button
              key={corner}
              type="button"
              tabIndex={-1}
              disabled={disabled}
              aria-label={label + " köşeden boyutlandır"}
              onPointerDown={(event) => begin(event, corner)}
              className={`absolute z-10 size-6 rounded-sm border-2 border-white bg-white/80 shadow ${className}`}
              style={{ touchAction: "none" }}
            />
          ))}
        </div>
      </div>
      <label className="block text-sm font-semibold">
        Kırpma alanı boyutu
        <input
          type="range"
          min={8}
          max={100}
          step={1}
          value={Math.round(cropFraction(frame, rect) * 100)}
          disabled={disabled}
          onChange={(event) => onChange(centeredCrop(frame, Number(event.target.value) / 100, { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }))}
          className="mt-2 block w-full accent-primary"
        />
      </label>
      <div className="flex flex-wrap items-start gap-4">
        <div className="w-32">
          <p className="mb-1 text-xs font-semibold text-muted">Ön izleme</p>
          <div className="relative overflow-hidden rounded-control border border-border bg-surface-muted" style={{ aspectRatio: frame.aspect }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={source} alt="Kırpılmış görsel ön izlemesi" draggable={false} className="absolute max-w-none" style={{ left: -rect.x / rect.width * 100 + "%", top: -rect.y / rect.height * 100 + "%", width: 100 / rect.width + "%", height: 100 / rect.height + "%" }} />
          </div>
        </div>
        <button type="button" disabled={disabled} onClick={() => onChange(null)} className="min-h-11 rounded-control border border-border px-4 text-sm font-extrabold disabled:opacity-50">Kırpmayı Sıfırla</button>
      </div>
    </div>
  );
}
