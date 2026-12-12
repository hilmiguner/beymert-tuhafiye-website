import type { PublicImageCrop } from "@/lib/public-image-crop-layout";

export type ContentImage = {
  src: string;
  alt: string;
  mediaId?: string;
  caption?: string;
  width: number;
  height: number;
  blurDataURL?: string;
  objectPosition?: string;
  crops?: readonly PublicImageCrop[];
};
