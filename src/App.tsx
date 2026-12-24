import { AboutPage } from "./AboutPage";
import { HomePage } from "./HomePage";
import { PolarisPage } from "./PolarisPage";
import { ProductPage } from "./ProductPage";
import { products } from "./products";
import { ProductsHubPage } from "./ProductsHubPage";
import { SiteLayout, type SitePage } from "./SiteLayout";
import { useRevealParallax } from "./useRevealParallax";

function getCurrentPage(pathname: string): SitePage {
  const product = products.find(({ slug }) =>
    new RegExp(`/products/${slug}/?$`).test(pathname)
  );
  if (product) return product.slug;
  if (/\/products\/?$/.test(pathname)) return "products";
  if (/\/polaris\/?$/.test(pathname)) return "polaris";
  if (/\/about\/?$/.test(pathname)) return "about";
  return "home";
}

function PageContent({ page }: { page: SitePage }) {
  switch (page) {
    case "home":
      return <HomePage />;
    case "about":
      return <AboutPage />;
    case "polaris":
      return <PolarisPage />;
    case "products":
      return <ProductsHubPage />;
    default: {
      const product = products.find(({ slug }) => slug === page);
      return product ? <ProductPage product={product} /> : <HomePage />;
    }
  }
}

export default function ElevatedSite() {
  useRevealParallax();

  const currentPage = getCurrentPage(window.location.pathname);

  return (
    <SiteLayout currentPage={currentPage}>
      <PageContent page={currentPage} />
    </SiteLayout>
  );
}
