/** Normalized crop coordinates relative to the decoded, orientation-corrected source. */
export type CropRect = { x: number; y: number; width: number; height: number };
export type CropPoint = { x: number; y: number };
export type CropCorner = "nw" | "ne" | "sw" | "se";
export type CropFrame = { sourceWidth: number; sourceHeight: number; aspect: number };

const MIN_FRACTION = 0.08;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function bounds(frame: CropFrame) {
  const { sourceWidth, sourceHeight, aspect } = frame;
  if (![sourceWidth, sourceHeight, aspect].every((n) => Number.isFinite(n) && n > 0)) {
    throw new RangeError("Invalid crop frame");
  }
  const ratio = aspect * sourceHeight / sourceWidth;
  if (!Number.isFinite(ratio) || ratio <= 0) throw new RangeError("Invalid crop ratio");
  const maxWidth = Math.min(1, ratio);
  return { ratio, maxWidth, minWidth: maxWidth * MIN_FRACTION };
}

export function centeredCrop(frame: CropFrame, fraction = 1, center: CropPoint = { x: 0.5, y: 0.5 }): CropRect {
  const { ratio, maxWidth, minWidth } = bounds(frame);
  if (![fraction, center.x, center.y].every(Number.isFinite)) throw new RangeError("Invalid crop coordinates");
  const width = clamp(maxWidth * fraction, minWidth, maxWidth);
  const height = width / ratio;
  return {
    x: clamp(center.x - width / 2, 0, Math.max(0, 1 - width)),
    y: clamp(center.y - height / 2, 0, Math.max(0, 1 - height)),
    width,
    height,
  };
}

/** Refit an existing crop to the current frame, preserving its focal center. */
export function normalizeCrop(frame: CropFrame, rect?: CropRect | null): CropRect {
  if (!rect || ![rect.x, rect.y, rect.width, rect.height].every(Number.isFinite) || rect.width <= 0 || rect.height <= 0) {
    return centeredCrop(frame);
  }
  const { ratio, maxWidth } = bounds(frame);
  const width = Math.max(rect.width, rect.height * ratio);
  return centeredCrop(frame, width / maxWidth, {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
  });
}

export function cropFraction(frame: CropFrame, rect: CropRect): number {
  return normalizeCrop(frame, rect).width / bounds(frame).maxWidth;
}

export function moveCrop(frame: CropFrame, rect: CropRect, delta: CropPoint): CropRect {
  const current = normalizeCrop(frame, rect);
  if (![delta.x, delta.y].every(Number.isFinite)) return current;
  return {
    ...current,
    x: clamp(current.x + delta.x, 0, Math.max(0, 1 - current.width)),
    y: clamp(current.y + delta.y, 0, Math.max(0, 1 - current.height)),
  };
}

/** Resize from a corner while holding the opposite corner fixed. */
export function resizeCrop(frame: CropFrame, rect: CropRect, corner: CropCorner, delta: CropPoint): CropRect {
  const current = normalizeCrop(frame, rect);
  if (![delta.x, delta.y].every(Number.isFinite)) return current;
  const { ratio, maxWidth, minWidth } = bounds(frame);
  const east = corner.endsWith("e");
  const south = corner.startsWith("s");
  const anchorX = east ? current.x : current.x + current.width;
  const anchorY = south ? current.y : current.y + current.height;
  const sx = east ? 1 : -1;
  const sy = south ? 1 : -1;
  const dx = (current.width + sx * delta.x) * frame.sourceWidth;
  const dy = (current.height + sy * delta.y) * frame.sourceHeight;
  // Orthogonally project the pointer onto the fixed-aspect diagonal in pixel space.
  const inverseAspect = 1 / frame.aspect;
  const candidateWidth = (dx + dy * inverseAspect) / (1 + inverseAspect * inverseAspect) / frame.sourceWidth;
  const limitX = east ? 1 - anchorX : anchorX;
  const limitY = south ? 1 - anchorY : anchorY;
  const limit = Math.min(maxWidth, limitX, limitY * ratio);
  const width = clamp(candidateWidth, Math.min(minWidth, limit), limit);
  const height = width / ratio;
  return {
    x: east ? anchorX : anchorX - width,
    y: south ? anchorY : anchorY - height,
    width,
    height,
  };
}
