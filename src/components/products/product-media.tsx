import { ContentImageView } from "@/components/media/content-image";
import { ProductArtwork } from "@/components/products/product-artwork";
import type { Product } from "@/types/product";

type ProductVariant = "main" | "detail" | "color";

const imageIndexByVariant: Record<ProductVariant, number> = {
  main: 0,
  detail: 1,
  color: 2,
};

export function ProductMedia({
  product,
  variant = "main",
  fill = false,
  priority = false,
  imageIndex,
  fit = "cover",
}: {
  product: Pick<Product, "name" | "images" | "artworkKind" | "colors">;
  variant?: ProductVariant;
  fill?: boolean;
  priority?: boolean;
  imageIndex?: number;
  fit?: "cover" | "contain";
}) {
  const images = product.images ?? [];
  const resolvedImageIndex = imageIndex ?? imageIndexByVariant[variant];
  const image = images[resolvedImageIndex] ?? images[0];

  if (!image) {
    return <ProductArtwork product={product} variant={variant} />;
  }

  return (
    <div
      className={
        fill
          ? "relative h-full min-h-0 w-full overflow-hidden bg-surface-muted"
          : "relative min-h-60 w-full overflow-hidden bg-surface-muted"
      }
    >
      <ContentImageView
        image={image}
        cropContext={fill ? undefined : "product-card"}
        priority={priority}
        fit={fit}
        sizes={
          fill
            ? "(max-width: 1023px) 100vw, 60vw"
            : "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
        }
      />
    </div>
  );
}
