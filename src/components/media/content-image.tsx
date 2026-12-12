"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import type { CropContext } from "@/lib/cms-image-crops";
import { cropCssVariables } from "@/lib/public-image-crop-layout";

import type { ContentImage } from "@/types/media";
import { cmsImageLoader, isLegacyCmsImageUrl, isPreoptimizedCmsImageUrl } from "@/lib/cms-image-paths";

export function ContentImageView({
  image,
  sizes,
  priority = false,
  className = "",
  fit = "cover",
  cropContext,
}: {
  image: ContentImage;
  sizes: string;
  priority?: boolean;
  className?: string;
  fit?: "cover" | "contain";
  cropContext?: CropContext;
}) {
  const cropStyle = cropContext && image.crops ? cropCssVariables(image.crops, cropContext) : null;
  const content = (
    <Image
      src={image.src}
      loader={isPreoptimizedCmsImageUrl(image.src) ? cmsImageLoader : undefined}
      unoptimized={isLegacyCmsImageUrl(image.src)}
      alt={image.alt}
      fill
      sizes={cropStyle ? "2000px" : sizes}
      priority={priority}
      placeholder={image.blurDataURL ? "blur" : "empty"}
      blurDataURL={image.blurDataURL}
      className={`${fit === "contain" ? "object-contain" : "object-cover"} ${className}`}
      style={{ objectPosition: image.objectPosition ?? "center" }}
    />
  );

  if (!cropStyle) return content;
  return (
    <div className="bt-crop-frame" style={cropStyle as CSSProperties}>
      <div className="bt-crop-source">{content}</div>
    </div>
  );
}
