import { fireEvent, render, screen, within } from "@testing-library/react";

import App from "../../src/App";
import { products, type Product } from "../../src/products";

const calendarUrl = "https://calendar.app.google/ShyxHfNAutZC3Dg7A";

const go = (path: string) => window.history.replaceState({}, "", path);

describe("product data follows the #58 content model", () => {
  const entries: readonly Product[] = products;

  it("lists Routewell and Orra, and keeps Polaris out as a case study", () => {
    expect(entries.map(({ slug }) => slug)).toEqual(["routewell", "orra"]);
  });

  it.each(entries.map((product) => [product.name, product] as const))(
    "%s stays within the field limits",
    (_name, product) => {
      expect(product.name.length).toBeLessThanOrEqual(20);
      expect(product.valueStatement.length).toBeLessThanOrEqual(90);
      expect(product.cardSummary.length).toBeLessThanOrEqual(140);
      expect(product.cta.label.length).toBeLessThanOrEqual(30);
      expect(product.cta.label).toContain(product.name);
      if (product.stageNote) {
        expect(product.stageNote.length).toBeLessThanOrEqual(80);
      }
      if (product.status === "coming_soon") {
        expect(product.capabilities?.length ?? 0).toBeLessThanOrEqual(3);
      }
      if (product.image) {
        expect(product.image.decorative || product.image.alt !== "").toBe(true);
      }
    }
  );

  it("keeps coming-soon copy free of dates and promises", () => {
    for (const product of entries.filter(
      ({ status }) => status === "coming_soon"
    )) {
      const copy = [
        product.valueStatement,
        product.cardSummary,
        ...product.description,
        product.stageNote ?? "",
        product.ctaLead ?? "",
      ].join(" ");

      expect(copy).not.toMatch(/\b(19|20)\d\d\b/);
      expect(copy).not.toMatch(/\bQ[1-4]\b|later this year|\bwill\b/i);
      expect(copy).not.toMatch(/\bmagic\b/i);
    }
  });
});

describe("primary navigation", () => {
  beforeEach(() => go("/"));

  it("lists Products, Work, About and Contact in order", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /primary/i });

    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")])
    ).toEqual([
      ["Products", "/products/"],
      ["Work", "/polaris/"],
      ["About", "/about/"],
      ["Contact", "#contact"],
    ]);
  });

  it("has a Menu disclosure that closes on Escape and returns focus", () => {
    render(<App />);
    const button = screen.getByRole("button", { name: /^menu$/i });
    const nav = screen.getByRole("navigation", { name: /primary/i });

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(
      document.getElementById(button.getAttribute("aria-controls")!)
    ).toBeInTheDocument();

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(nav).toHaveAttribute("data-open", "true");

    const link = within(nav).getByRole("link", { name: /^about$/i });
    link.focus();
    fireEvent.keyDown(link, { key: "Escape" });

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });

  it("closes the menu on an outside pointer or after choosing a link", () => {
    render(<App />);
    const button = screen.getByRole("button", { name: /^menu$/i });

    fireEvent.click(button);
    fireEvent.pointerDown(document.body);
    expect(button).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(button);
    fireEvent.click(screen.getByRole("link", { name: /^contact$/i }));
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it.each([
    ["/products/", "page"],
    ["/products/orra/", "true"],
  ])("marks Products as current on %s", (path, current) => {
    go(path);
    render(<App />);

    expect(screen.getByRole("link", { name: /^products$/i })).toHaveAttribute(
      "aria-current",
      current
    );
    expect(screen.getByRole("link", { name: /^work$/i })).not.toHaveAttribute(
      "aria-current"
    );
  });

  it("marks Work as the current page on the Polaris case study", () => {
    go("/polaris/");
    render(<App />);

    expect(screen.getByRole("link", { name: /^work$/i })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(
      screen.getByRole("link", { name: /^products$/i })
    ).not.toHaveAttribute("aria-current");
  });
});

describe("products hub", () => {
  beforeEach(() => go("/products/"));

  it("lists each product as a card with its status in the link name", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { level: 1, name: /products we build/i })
    ).toBeInTheDocument();
    for (const product of products) {
      const link = screen.getByRole("link", {
        name: new RegExp(`^${product.name}\\s*,\\s*Coming soon$`),
      });
      expect(link).toHaveAttribute("href", `/products/${product.slug}/`);
      expect(link.closest("h2")).not.toBeNull();
      expect(screen.getByText(product.cardSummary)).toBeInTheDocument();
    }
    expect(
      screen.getByRole("link", { name: /polaris case study/i })
    ).toHaveAttribute("href", "/polaris/");
  });
});

describe("home page products band", () => {
  beforeEach(() => go("/"));

  it("sits after the services and before the approach band", () => {
    const { container } = render(<App />);
    const ids = Array.from(container.querySelectorAll("main > section")).map(
      (section) => section.id
    );

    expect(ids.indexOf("products")).toBe(ids.indexOf("services") + 1);
    expect(ids.indexOf("approach")).toBe(ids.indexOf("products") + 1);

    const band = screen.getByRole("region", { name: /products we build/i });
    expect(within(band).getAllByRole("heading", { level: 3 })).toHaveLength(
      products.length
    );
  });
});

describe.each(products.map((product) => [product.slug, product] as const))(
  "%s product page",
  (slug, product) => {
    beforeEach(() => go(`/products/${slug}/`));

    it("renders one h1, a text status and the call CTA", () => {
      render(<App />);

      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
      expect(
        screen.getByRole("heading", { level: 1, name: product.valueStatement })
      ).toBeInTheDocument();

      const hero = screen.getByRole("region", { name: product.valueStatement });
      expect(within(hero).getByText("Coming soon")).toBeInTheDocument();

      const cta = screen.getByRole("link", {
        name: `${product.cta.label} (opens in a new tab)`,
      });
      expect(cta).toHaveAttribute("href", calendarUrl);
      expect(cta).toHaveAttribute("target", "_blank");

      expect(
        within(
          screen.getByRole("region", { name: /interested in/i })
        ).getByRole("link", { name: /hello@elevatedthinking\.co/i })
      ).toHaveAttribute(
        "href",
        `mailto:hello@elevatedthinking.co?subject=${encodeURIComponent(
          `${product.name} early interest`
        )}`
      );
    });

    it("links to the other products and back to the hub", () => {
      render(<App />);

      const others = screen.getByRole("region", { name: /other products/i });
      const hrefs = within(others)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href"));

      expect(hrefs).not.toContain(`/products/${slug}/`);
      expect(hrefs).toContain("/products/");
    });
  }
);

describe("Orra page copy", () => {
  it("shows the audience and leaves Polaris off the page", () => {
    go("/products/orra/");
    render(<App />);

    const audience = screen.getByRole("region", { name: /who it’s for/i });
    expect(within(audience).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("main")).not.toHaveTextContent(
      /polaris|space force/i
    );
  });
});

describe("Polaris case study", () => {
  beforeEach(() => go("/polaris/"));

  it("nests the approach columns under an h2", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { level: 2, name: /project approach/i })
    ).toBeInTheDocument();
    for (const title of ["Challenge", "Approach", "Outcome"]) {
      expect(
        screen.getByRole("heading", { level: 3, name: title })
      ).toBeInTheDocument();
    }
  });

  it("asks for a conversation, not a demo, and announces the new tab", () => {
    render(<App />);

    expect(
      screen.queryByRole("link", { name: /request a demo/i })
    ).not.toBeInTheDocument();
    for (const link of screen.getAllByRole("link", {
      name: /start a conversation/i,
    })) {
      expect(link).toHaveTextContent(/opens in a new tab/i);
    }
  });
});
