import { getCategoryDescendantSlugs } from "@/lib/category-hierarchy";
import { getPublicCategories } from "@/lib/public-categories";
import { getPublicProducts } from "@/lib/public-products";

const partyCategorySlugs = [
  "balonlar-balon-aksesuarlari",
  "parti-malzemeleri",
  "bebek-dogum-urunleri",
  "kina-bekarliga-veda-urunleri",
  "hediyelik-esya",
] as const;

export async function getLocalPartyProducts() {
  const [categories, products] = await Promise.all([
    getPublicCategories(),
    getPublicProducts(),
  ]);
  const slugs = new Set(
    partyCategorySlugs.flatMap((slug) => [...getCategoryDescendantSlugs(categories, slug)]),
  );
  return products.filter((product) => {
    const assignedSlugs = product.categorySlugs?.length
      ? product.categorySlugs
      : [product.categorySlug];
    return assignedSlugs.some((slug) => slugs.has(slug));
  });
}
