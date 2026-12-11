import Link from "next/link";
import type { getLocalGuideGroups } from "@/lib/local-guide-content";

export function LocalCatalogueLinks({
  groups,
}: {
  groups: ReturnType<typeof getLocalGuideGroups>;
}) {
  if (groups.length === 0) return null;
  return (
    <div data-local-catalogue="true" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map(({ category, products }) => (
        <article key={category.slug} className="min-w-0 rounded-card border border-border bg-surface p-5 shadow-soft">
          <h3 className="bt-display text-2xl font-semibold">
            <Link href={`/kategoriler/${category.slug}`} className="hover:text-primary">
              {category.name} <span aria-hidden="true">→</span>
            </Link>
          </h3>
          {products.length > 0 ? (
            <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
              {products.slice(0, 2).map((product) => (
                <li key={product.slug}>
                  <Link href={`/urunler/${product.slug}`} className="font-semibold underline-offset-4 hover:text-primary hover:underline">
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm leading-6 text-muted">Bu kategori için güncel ürün seçeneklerini mağazadan sorabilirsin.</p>
          )}
        </article>
      ))}
    </div>
  );
}
