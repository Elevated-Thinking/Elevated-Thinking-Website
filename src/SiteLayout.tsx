import type { ReactNode } from "react";

import logoUrl from "./assets/elevated-logo.svg";
import type { ProductSlug } from "./products";
import { footerEmail } from "./siteConfig";
import { SiteNav, type NavItem } from "./SiteNav";

export type SitePage = "home" | "about" | "polaris" | "products" | ProductSlug;

export const siteUrl = (path = "") => {
  const previewBase = window.location.pathname.match(
    /^\/preview\/(?:pr\/[^/]+\/)?/
  )?.[0];

  return `${previewBase ?? "/"}${path.replace(/^\//, "")}`;
};

export function SiteLayout({
  currentPage,
  children,
}: {
  currentPage: SitePage;
  children: ReactNode;
}) {
  const isProductPage = !["home", "about", "polaris", "products"].includes(
    currentPage
  );
  const navItems: NavItem[] = [
    {
      label: "Products",
      href: siteUrl("products/"),
      current:
        currentPage === "products"
          ? "page"
          : isProductPage
            ? "true"
            : undefined,
    },
    {
      label: "Work",
      href: siteUrl("polaris/"),
      current: currentPage === "polaris" ? "page" : undefined,
    },
    {
      label: "About",
      href: siteUrl("about/"),
      current: currentPage === "about" ? "page" : undefined,
    },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <div
      id="top"
      className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)]"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--color-primary)] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-[var(--color-border--default)] bg-[var(--color-background)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <a
            href={currentPage === "home" ? "#top" : siteUrl()}
            className="flex items-center"
            aria-label="Elevated home"
          >
            <img
              src={logoUrl}
              alt="Elevated"
              className="brand-logo brand-logo-header"
              width="895"
              height="130"
            />
          </a>
          <SiteNav items={navItems} />
        </div>
      </header>

      <main id="main-content">{children}</main>

      <footer
        id="contact"
        className="border-t border-[var(--color-border--default)] px-6 py-10"
      >
        <div className="mx-auto grid max-w-7xl gap-y-2 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-x-8">
          <img
            src={logoUrl}
            alt="Elevated"
            className="brand-logo brand-logo-footer lg:col-start-1 lg:row-start-1"
            width="895"
            height="130"
          />
          <p className="text-sm text-[var(--color-text-muted)] lg:col-start-1 lg:row-start-2">
            Design-led strategy and AI-enabled product work.
          </p>
          <address className="mt-4 text-sm not-italic lg:col-start-2 lg:row-start-2 lg:mt-0 lg:justify-self-end">
            <div>
              <a
                className="text-inherit"
                href={`mailto:${footerEmail}?subject=Hello`}
              >
                {footerEmail}
              </a>
            </div>
          </address>
        </div>
      </footer>
    </div>
  );
}
