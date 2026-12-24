import type { ResponsiveImageAsset } from "./imageAssets";
import { calendarUrl, footerEmail } from "./siteConfig";

/**
 * Every product the site presents, in one place (issue #58).
 *
 * One template renders both states. A product moves from coming soon to live
 * by changing `status` and filling the fields that become required.
 *
 * Coming-soon rules (see the #58 content model): no dates, only capabilities
 * that work in a current build, no customer or agency names, no compliance
 * claims, no unmeasured numbers, no pricing, final names only, and concept
 * images carry a visible "Design concept" caption. Lindsey or Paul signs off
 * each entry before it publishes.
 *
 * Polaris is client work, so it lives at /polaris/ as a case study and is not
 * in this list (issue #57).
 */

export type ProductStatus = "live" | "coming_soon";

export type ProductCta = {
  type: "demo" | "call" | "email" | "waitlist";
  /** ≤ 30 characters, starts with a verb, names the product. */
  label: string;
  href: string;
  opensNewTab: boolean;
};

export type ProductImage = {
  asset: ResponsiveImageAsset;
  /** "" only when decorative is true. */
  alt: string;
  decorative: boolean;
  /** Shows a visible "Design concept" caption. */
  isConcept: boolean;
};

export type Product = {
  /** Final name only, ≤ 20 characters. */
  name: string;
  /** The page lives at /products/<slug>/. */
  slug: string;
  status: ProductStatus;
  /** ≤ 90 characters. The page h1. */
  valueStatement: string;
  /** ≤ 140 characters. Home page and product hub cards. */
  cardSummary: string;
  /** Paragraphs. Live ≤ 600 characters in total, coming soon ≤ 300. */
  description: readonly string[];
  /** 1–3 segments. Required when live. */
  audience?: readonly string[];
  /** Live 3–6, coming soon 0–3 (only what works in a current build). */
  capabilities?: readonly { title: string; detail?: string }[];
  cta: ProductCta;
  /** Optional line above the CTA. */
  ctaLead?: string;
  /** Required by the content model; optional here until art exists. */
  image?: ProductImage;
  /** Coming soon only, ≤ 80 characters, no dates. */
  stageNote?: string;
};

export const statusLabel: Record<ProductStatus, string> = {
  live: "Live",
  coming_soon: "Coming soon",
};

const callCta = (name: string): ProductCta => ({
  type: "call",
  label: `Talk to us about ${name}`,
  href: calendarUrl,
  opensNewTab: true,
});

export const products = [
  {
    // TODO(#59): replace this placeholder with the approved Routewell copy.
    // Routewell is a tentative name until the Dec 15 naming decision.
    name: "Routewell",
    slug: "routewell",
    status: "coming_soon",
    valueStatement: "Routewell is in development.",
    cardSummary:
      "We’re building Routewell now. Details go here once we can stand behind them.",
    description: [
      "We’re building Routewell now, and we share details here only once we can stand behind them. If it sounds relevant to your work, we’re glad to talk.",
    ],
    cta: callCta("Routewell"),
    stageNote: "In active development.",
  },
  {
    // Copy from "Orra product page copy.md" (#60). Orra is a working name,
    // and the claims table in that doc still needs Lindsey and Paul's yes.
    name: "Orra",
    slug: "orra",
    status: "coming_soon",
    valueStatement: "Orra prepares the work. Your people make the call.",
    cardSummary:
      "Specialist AI agents that do the prep work, so your people can make the call.",
    description: [
      "Orra is a set of specialist AI agents. Each one does a single job, like onboarding or IT support, and works on top of the systems your organization already uses.",
      "Instead of opening on an empty chat box, Orra opens on the work it has already prepared: a prioritized list of what’s due, a form filled in with what it knows, and the article that answers the next question. Chat is there when people want it. A person reviews every consequential step before anything is submitted.",
      "We’re building Orra now, starting with an agent that guides people and their families through a relocation, from leaving one location to settling in at the next.",
    ],
    audience: ["Government and defense", "Universities", "Enterprises"],
    cta: callCta("Orra"),
    ctaLead:
      "Orra is in development. If your organization onboards, relocates or supports people at scale, we’d like to hear how that works for you today.",
    stageNote: "In active development.",
  },
] as const satisfies readonly Product[];

export type ProductSlug = (typeof products)[number]["slug"];

export const productPath = (product: Pick<Product, "slug">) =>
  `products/${product.slug}/`;

export const productEmailHref = (product: Pick<Product, "name" | "status">) =>
  `mailto:${footerEmail}?subject=${encodeURIComponent(
    `${product.name} ${product.status === "live" ? "demo" : "early interest"}`
  )}`;
