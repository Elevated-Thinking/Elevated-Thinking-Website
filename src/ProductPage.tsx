import { ProductCardList, StatusBadge } from "./ProductCard";
import { productEmailHref, products, type Product } from "./products";
import { ResponsiveImage } from "./ResponsiveImage";
import { siteUrl } from "./SiteLayout";
import { footerEmail } from "./siteConfig";

/**
 * Product page template for live and coming-soon products (issue #65).
 * Status drives the badge, the section copy and the email subject; the
 * layout stays the same so a product changes state without a redesign.
 */
export function ProductPage({ product }: { product: Product }) {
  const isComingSoon = product.status === "coming_soon";
  const others = products.filter(({ slug }) => slug !== product.slug);
  const newTabProps = product.cta.opensNewTab
    ? { rel: "noreferrer", target: "_blank" }
    : {};

  return (
    <>
      <section className="product-page-hero" aria-labelledby="product-title">
        <div className="product-page-intro reveal-copy" data-reveal="copy">
          <p className="product-page-meta">
            <span className="section-eyebrow">{product.name}</span>
            {isComingSoon ? <StatusBadge status={product.status} /> : null}
          </p>
          <h1 id="product-title">{product.valueStatement}</h1>
          {product.description.map((paragraph) => (
            <p key={paragraph} className="product-page-description">
              {paragraph}
            </p>
          ))}
          {isComingSoon && product.stageNote ? (
            <p className="product-page-stage">{product.stageNote}</p>
          ) : null}
        </div>

        {product.image ? (
          <figure
            className="product-page-visual reveal-image"
            data-reveal="image"
          >
            <ResponsiveImage
              image={{
                ...product.image.asset,
                alt: product.image.decorative ? "" : product.image.alt,
              }}
              sizes="(min-width: 1024px) 50vw, 100vw"
              eager
            />
            {product.image.isConcept ? (
              <figcaption>Design concept</figcaption>
            ) : null}
          </figure>
        ) : null}
      </section>

      {product.audience?.length ? (
        <section
          className="product-page-section"
          aria-labelledby="product-audience"
        >
          <h2 id="product-audience">Who it’s for</h2>
          <ul className="product-page-audience">
            {product.audience.map((segment) => (
              <li key={segment}>{segment}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {product.capabilities?.length ? (
        <section
          className="product-page-section"
          aria-labelledby="product-capabilities"
        >
          <h2 id="product-capabilities">
            {isComingSoon ? "What works today" : "Key capabilities"}
          </h2>
          <ul className="product-page-capabilities">
            {product.capabilities.map(({ title, detail }) => (
              <li key={title}>
                <h3>{title}</h3>
                {detail ? <p>{detail}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="product-page-cta" aria-labelledby="product-cta">
        <h2 id="product-cta">
          {isComingSoon
            ? `Interested in ${product.name}?`
            : `See ${product.name} in action`}
        </h2>
        {product.ctaLead ? <p>{product.ctaLead}</p> : null}
        <div className="product-page-actions">
          <a href={product.cta.href} {...newTabProps}>
            {product.cta.label}
            {product.cta.opensNewTab ? (
              <span className="sr-only"> (opens in a new tab)</span>
            ) : null}
          </a>
          <p>
            Or email us at <a href={productEmailHref(product)}>{footerEmail}</a>
          </p>
        </div>
      </section>

      {others.length ? (
        <section
          className="product-page-section"
          aria-labelledby="product-others"
        >
          <h2 id="product-others">Other products</h2>
          <ProductCardList items={others} />
          <p className="product-page-back">
            <a href={siteUrl("products/")}>All products</a>
          </p>
        </section>
      ) : null}
    </>
  );
}
