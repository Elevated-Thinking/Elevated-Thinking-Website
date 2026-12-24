import { ProductCardList } from "./ProductCard";
import { products } from "./products";
import { siteUrl } from "./SiteLayout";

export function ProductsHubPage() {
  return (
    <>
      <section className="products-hub" aria-labelledby="products-title">
        <p className="section-eyebrow">Products</p>
        <h1 id="products-title">Products we build</h1>
        <p className="products-hub-intro">
          Elevated builds a small set of products with the same practice we
          bring to client work. Each one shows where it stands today.
        </p>
        <ProductCardList items={products} headingLevel="h2" />
        <p className="products-proof">
          Looking for our client work? Read the{" "}
          <a href={siteUrl("polaris/")}>Polaris case study</a>.
        </p>
      </section>
    </>
  );
}
