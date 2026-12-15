import { productPath, statusLabel, type Product } from "./products";
import { siteUrl } from "./SiteLayout";

export function StatusBadge({ status }: { status: Product["status"] }) {
  return (
    <span className={`product-status product-status-${status}`}>
      {statusLabel[status]}
    </span>
  );
}

/**
 * One product entry as a card. The only link is on the product name and is
 * stretched over the card, so there are no nested links, and the status is
 * real text inside the link's accessible name.
 */
export function ProductCard({
  product,
  headingLevel: Heading = "h3",
}: {
  product: Pick<Product, "name" | "slug" | "status" | "cardSummary">;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <article className="product-card">
      <Heading className="product-card-name">
        <a href={siteUrl(productPath(product))}>
          {product.name}
          <span className="sr-only">, </span>
          <StatusBadge status={product.status} />
        </a>
      </Heading>
      <p>{product.cardSummary}</p>
    </article>
  );
}

export function ProductCardList({
  items,
  headingLevel,
}: {
  items: readonly Pick<Product, "name" | "slug" | "status" | "cardSummary">[];
  headingLevel?: "h2" | "h3";
}) {
  return (
    <ul className="product-card-list">
      {items.map((product) => (
        <li key={product.slug}>
          <ProductCard product={product} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
