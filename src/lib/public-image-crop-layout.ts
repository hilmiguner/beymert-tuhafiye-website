import type { CropContext, CropViewport } from "@/lib/cms-image-crops";
import type { CropRect } from "@/lib/image-crop-geometry";

export type PublicImageCrop = {
  context: CropContext;
  viewport: CropViewport;
  sourceWidth: number;
  sourceHeight: number;
  rect: CropRect;
};

const devices = ["mobile", "tablet", "desktop"] as const;
type Device = typeof devices[number];

/** Never borrow a crop from another display context. A single saved device
 * profile can be used on the other devices until explicitly overridden. */
export function selectPublicCrop(crops: readonly PublicImageCrop[], context: CropContext, device: Device) {
  const candidates = crops.filter((crop) => crop.context === context);
  const direct = candidates.find((crop) => crop.viewport === device)
    ?? candidates.find((crop) => crop.viewport === "default");
  if (direct) return direct;
  const index = devices.indexOf(device);
  return candidates.filter((crop) => crop.viewport !== "default")
    .sort((a, b) => Math.abs(devices.indexOf(a.viewport as Device) - index) - Math.abs(devices.indexOf(b.viewport as Device) - index)
      || devices.indexOf(a.viewport as Device) - devices.indexOf(b.viewport as Device))[0];
}

/** The absolute image covers the actual frame using only pixels inside the
 * selected rectangle. cqw/cqh resolve against an explicit size container;
 * equal aspect produces exactly the selection, other ratios trim further
 * about its center. Never stretch the original image. */
export function cropCssValues(crop: PublicImageCrop) {
  const { rect: r, sourceWidth, sourceHeight } = crop;
  const aspect = sourceWidth / sourceHeight;
  const cx = r.x + r.width / 2;
  const cy = r.y + r.height / 2;
  return {
    width: `max(${100 / r.width}cqw, ${100 * aspect / r.height}cqh)`,
    height: `max(${100 / (r.width * aspect)}cqw, ${100 / r.height}cqh)`,
    x: `${-100 * cx}%`,
    y: `${-100 * cy}%`,
  };
}

export function cropCssVariables(crops: readonly PublicImageCrop[], context: CropContext): Record<string, string> | null {
  const result: Record<string, string> = {};
  for (const device of devices) {
    const crop = selectPublicCrop(crops, context, device);
    if (!crop) return null;
    for (const [key, value] of Object.entries(cropCssValues(crop))) {
      result[`--bt-crop-${device}-${key}`] = value;
    }
  }
  return result;
}
