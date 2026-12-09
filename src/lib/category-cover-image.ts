import type { ContentImage } from "@/types/media";
import type { Tables } from "@/types/database";

type CoverMedia = Pick<
  Tables<"media_assets">,
  "id" | "storage_path" | "alt_text" | "width" | "height"
>;

export function categoryCoverImage(
  media: CoverMedia | null,
  categoryName: string,
  publicUrl: (path: string) => string,
): ContentImage | undefined {
  if (!media?.storage_path) return undefined;

  return {
    mediaId: media.id,
    src: publicUrl(media.storage_path),
    alt: media.alt_text.trim() || categoryName + " kategori görseli",
    width: media.width ?? 1600,
    height: media.height ?? 1200,
  };
}
