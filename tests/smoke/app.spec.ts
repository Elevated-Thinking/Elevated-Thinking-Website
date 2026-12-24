import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const calendarUrl = "https://calendar.app.google/ShyxHfNAutZC3Dg7A";

async function gotoApp(page: Page) {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: /systems thinking,\s*designed for reality\./i,
    })
  ).toBeVisible();
}

test("app smoke", async ({ page }) => {
  await gotoApp(page);

  await expect(
    page.getByRole("heading", {
      name: /built for work where decisions actually matter\./i,
    })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /contact/i })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /hello@elevatedthinking\.co/i })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /start a conversation/i }).first()
  ).toHaveAttribute("href", calendarUrl);
  await expect(
    page.getByRole("link", { name: /start a conversation/i }).first()
  ).toHaveAttribute("target", "_blank");
  await expect(
    page.getByRole("img", { name: /elevated/i }).first()
  ).toBeVisible();
});

test("mobile header puts the nav behind a Menu disclosure", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await gotoApp(page);

  const menu = page.getByRole("button", { name: /^menu$/i });
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("link", { name: /^about$/i })).toBeHidden();

  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  for (const [name, href] of [
    ["Products", "/products/"],
    ["Work", "/polaris/"],
    ["About", "/about/"],
    ["Contact", "#contact"],
  ]) {
    const link = page.getByRole("link", { name, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", href);
    const box = await link.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  }
  await expect(page.getByRole("link", { name: /^home$/i })).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();
});

test("desktop header shows the nav inline without a Menu button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await gotoApp(page);

  await expect(page.getByRole("button", { name: /^menu$/i })).toBeHidden();
  for (const name of ["Products", "Work", "About", "Contact"]) {
    await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
  }
});

test("about page smoke", async ({ page }) => {
  await page.goto("/about/");

  await expect(
    page.getByRole("heading", {
      name: /where experience, systems, and outcomes are elevated together\./i,
    })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: /why organizations partner with elevated/i,
    })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /what we do/i })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /^home$/i })).toHaveCount(0);
  await expect(page.getByLabel("Elevated home")).toHaveAttribute("href", "/");
  await expect(page.getByRole("link", { name: /^about$/i })).toHaveAttribute(
    "aria-current",
    "page"
  );
  await expect(
    page.getByRole("link", { name: /start a conversation/i }).first()
  ).toHaveAttribute("href", calendarUrl);
});

test("Polaris case study loads with its case-study actions", async ({
  page,
}) => {
  await page.goto("/polaris/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /polaris brings clarity to complex mission work\./i,
    })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: /one connected practice, from insight to delivery\./i,
    })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /start a conversation/i }).first()
  ).toHaveAttribute("href", calendarUrl);
  await expect(page.getByRole("link", { name: /request a demo/i })).toHaveCount(
    0
  );
  await expect(
    page.getByRole("link", { name: "Work", exact: true })
  ).toHaveAttribute("aria-current", "page");
  await expect(
    page.getByRole("link", { name: /explore our capabilities/i })
  ).toHaveAttribute("href", "/about/#capabilities");
  await expect(page.getByLabel("Elevated home")).toHaveAttribute("href", "/");
});

test("about hero visual removes the center outcomes card", async ({ page }) => {
  await page.goto("/about/");

  const heroVisual = page.getByLabel(
    /connected workflow diagram linking people, systems, and experience/i
  );
  await expect(heroVisual).toBeVisible();
  await expect(page.locator(".about-outcome-mark")).toHaveCount(0);
  await expect(
    page.locator(".about-node", { hasText: "Experience" })
  ).toBeVisible();
  await expect(
    page.locator(".about-node", { hasText: "Outcomes" })
  ).toHaveCount(0);
});

test("about page why visual matches desktop card composition", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/about/");

  const visual = page.locator(".why-visual");
  const people = visual.locator("article", { hasText: "People" });
  const product = visual.locator("article", { hasText: "Product" });
  const technology = visual.locator("article", { hasText: "Technology" });
  const mission = visual.locator("article", { hasText: "Mission / Business" });

  await expect(visual).toBeVisible();
  await expect(people).toBeVisible();
  await expect(product).toBeVisible();
  await expect(technology).toBeVisible();
  await expect(mission).toBeVisible();

  const [peopleBox, productBox, technologyBox, missionBox] = await Promise.all([
    people.boundingBox(),
    product.boundingBox(),
    technology.boundingBox(),
    mission.boundingBox(),
  ]);

  expect(peopleBox).not.toBeNull();
  expect(productBox).not.toBeNull();
  expect(technologyBox).not.toBeNull();
  expect(missionBox).not.toBeNull();

  expect(peopleBox!.height).toBeGreaterThan(230);
  expect(productBox!.x).toBeGreaterThan(peopleBox!.x + peopleBox!.width * 0.65);
  expect(missionBox!.x).toBeGreaterThan(
    technologyBox!.x + technologyBox!.width * 0.65
  );
  expect(technologyBox!.y).toBeGreaterThan(peopleBox!.y + peopleBox!.height);
  expect(missionBox!.y).toBeGreaterThan(productBox!.y + productBox!.height);
  expect(productBox!.y).toBeGreaterThan(peopleBox!.y + 40);
  expect(missionBox!.y).toBeGreaterThan(technologyBox!.y);
});

test("about page why visual and experience band stack cleanly on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/about/");

  await expect
    .poll(() =>
      page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }))
    )
    .toEqual({ clientWidth: 390, scrollWidth: 390 });

  for (const selector of [".why-visual article", ".experience-band li"]) {
    const items = page.locator(selector);
    const count = await items.count();
    expect(count).toBeGreaterThan(1);

    const boxes = await items.evaluateAll((elements) =>
      elements.map((element) => {
        const box = element.getBoundingClientRect();
        return {
          height: box.height,
          width: box.width,
          x: box.x,
          y: box.y,
        };
      })
    );

    for (let index = 1; index < boxes.length; index += 1) {
      expect(boxes[index].y).toBeGreaterThan(
        boxes[index - 1].y + boxes[index - 1].height - 1
      );
      expect(Math.abs(boxes[index].x - boxes[0].x)).toBeLessThan(2);
      expect(Math.abs(boxes[index].width - boxes[0].width)).toBeLessThan(2);
    }
  }
});

test("about page relevant experience band is less pill-shaped on desktop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/about/");

  const band = page.locator(".experience-band");
  await expect(band).toBeVisible();

  const styles = await band.evaluate((element) => {
    const style = window.getComputedStyle(element);
    return {
      borderRadius: Number.parseFloat(style.borderTopLeftRadius),
      paddingLeft: Number.parseFloat(style.paddingLeft),
      width: element.getBoundingClientRect().width,
    };
  });

  expect(styles.borderRadius).toBeLessThanOrEqual(32);
  expect(styles.paddingLeft).toBeGreaterThanOrEqual(32);
  expect(styles.width).toBeLessThanOrEqual(1280);
});

test("about page environment rows have a subtle hover treatment", async ({
  page,
}) => {
  await page.goto("/about/");

  const item = page.locator(".environment-list li", {
    hasText: "Government & defense",
  });
  await expect(item).toBeVisible();

  await item.hover();

  await expect(item).toHaveCSS("color", "rgb(193, 74, 17)");
  await expect
    .poll(() => item.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe("none");
});

test("app exposes favicon assets", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.locator('link[rel="icon"][href="/favicon.ico"]')
  ).toHaveAttribute("sizes", "any");
  await expect(
    page.locator('link[rel="icon"][href="/favicon.svg"]')
  ).toHaveAttribute("type", "image/svg+xml");
  await expect(
    page.locator('link[rel="apple-touch-icon"][href="/apple-touch-icon.png"]')
  ).toHaveAttribute("sizes", "180x180");
  await expect(
    page.locator('link[rel="mask-icon"][href="/safari-pinned-tab.svg"]')
  ).toHaveAttribute("color", "#37514e");
  await expect(
    page.locator('link[rel="manifest"][href="/site.webmanifest"]')
  ).toHaveCount(1);

  for (const assetPath of [
    "/favicon.ico",
    "/favicon.svg",
    "/favicon-16x16.png",
    "/favicon-32x32.png",
    "/apple-touch-icon.png",
    "/android-chrome-192x192.png",
    "/android-chrome-512x512.png",
    "/safari-pinned-tab.svg",
    "/site.webmanifest",
  ]) {
    const response = await page.request.get(assetPath);
    expect(response.ok()).toBe(true);
  }
});

test("app exposes SEO and sharing metadata", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Elevated Thinking");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://elevatedthinking.co/"
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "index,follow,max-image-preview:large"
  );

  const expectedOgTags = {
    "og:site_name": "Elevated Thinking",
    "og:title": "Elevated Thinking",
    "og:description":
      "Design-led strategy and AI-enabled product work for complex environments.",
    "og:type": "website",
    "og:url": "https://elevatedthinking.co/",
    "og:image": "https://elevatedthinking.co/og-image.jpg",
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt": "Elevated Thinking",
    "og:locale": "en_US",
  };

  for (const [property, content] of Object.entries(expectedOgTags)) {
    await expect(page.locator(`meta[property="${property}"]`)).toHaveAttribute(
      "content",
      content
    );
  }

  await expect(page.locator('meta[name^="twitter:"]')).toHaveCount(0);
});

test("generated SEO files and permanent social preview image are served", async ({
  page,
}) => {
  const robotsResponse = await page.request.get("/robots.txt");
  expect(robotsResponse.ok()).toBe(true);
  const robotsText = await robotsResponse.text();
  expect(robotsText).toContain("User-agent: *");
  expect(robotsText).toContain("Allow: /");
  expect(robotsText).toContain(
    "Sitemap: https://elevatedthinking.co/sitemap.xml"
  );

  const sitemapResponse = await page.request.get("/sitemap.xml");
  expect(sitemapResponse.ok()).toBe(true);
  const sitemapText = await sitemapResponse.text();
  expect(sitemapText).toMatch(
    /<loc>\s*https:\/\/elevatedthinking\.co\/\s*<\/loc>/
  );
  expect(sitemapText).toMatch(
    /<loc>\s*https:\/\/elevatedthinking\.co\/about\/?\s*<\/loc>/
  );
  expect(sitemapText).toMatch(
    /<loc>\s*https:\/\/elevatedthinking\.co\/polaris\/?\s*<\/loc>/
  );
  expect(
    sitemapText.match(/<loc>\s*https:\/\/elevatedthinking\.co\/\s*<\/loc>/g)
  ).toHaveLength(1);
  expect(
    sitemapText.match(
      /<loc>\s*https:\/\/elevatedthinking\.co\/polaris\/?\s*<\/loc>/g
    )
  ).toHaveLength(1);
  expect(
    sitemapText.match(
      /<loc>\s*https:\/\/elevatedthinking\.co\/about\/?\s*<\/loc>/g
    )
  ).toHaveLength(1);

  const ogImageResponse = await page.request.get("/og-image.jpg");
  expect(ogImageResponse.ok()).toBe(true);
  expect(ogImageResponse.headers()["content-type"]).toContain("image/jpeg");
});

test("page photography loads from local build assets", async ({ page }) => {
  await gotoApp(page);

  for (const name of [
    /person writing on white paper/i,
    /macbook near an open book/i,
    /workflow diagram/i,
    /two women sitting together/i,
    /person using a macbook/i,
  ]) {
    const image = page.getByRole("img", { name });
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await expect
      .poll(() =>
        image.evaluate((element) => {
          const img = element as HTMLImageElement;
          return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
        })
      )
      .toBe(true);
  }

  const photoSources = await page
    .locator("main picture img")
    .evaluateAll((images) =>
      images.map((image) => (image as HTMLImageElement).currentSrc)
    );
  const pageOrigin = new URL(page.url()).origin;

  expect(photoSources).toHaveLength(5);
  for (const source of photoSources) {
    const url = new URL(source);
    expect(url.origin).toBe(pageOrigin);
    expect(url.pathname).toContain("/assets/");
  }
});

const wcagAaTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const accessibilityPages = [
  { name: "home", path: "/" },
  { name: "about", path: "/about/" },
  { name: "Polaris", path: "/polaris/" },
  { name: "products hub", path: "/products/" },
  { name: "Routewell", path: "/products/routewell/" },
  { name: "Orra", path: "/products/orra/" },
];

const accessibilityViewports = [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "mobile", width: 390, height: 844 },
];

for (const { name, path } of accessibilityPages) {
  for (const viewport of accessibilityViewports) {
    test(`${name} page meets WCAG 2.2 AA on ${viewport.name}`, async ({
      page,
    }) => {
      // Reduced motion reveals every [data-reveal] section up front, so axe
      // scans the full page instead of only what is in the first viewport.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });
      await page.goto(path);
      await expect(page.locator("main")).toBeVisible();

      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(wcagAaTags)
        .analyze();
      expect(accessibilityScanResults.violations).toEqual([]);
    });
  }
}

test("muted body text and on-dark accents use AA-safe color tokens", async ({
  page,
}) => {
  await page.goto("/about/");
  for (const selector of [".capability-card p", ".why-visual p"]) {
    await expect(page.locator(selector).first()).toHaveCSS(
      "color",
      // Design system --color-text--muted (neutral-60 #5e605e): 6.34:1 on white.
      "rgb(94, 96, 94)"
    );
  }

  await page.goto("/polaris/");
  for (const selector of [
    ".polaris-contribution .section-eyebrow",
    ".polaris-contribution li span",
  ]) {
    await expect(page.locator(selector).first()).toHaveCSS(
      "color",
      // Design system rust-20 (#f4af92): 4.65:1 on Iron Forest.
      "rgb(244, 175, 146)"
    );
  }
});

test("open mobile menu meets WCAG 2.2 AA", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products/orra/");
  await page.getByRole("button", { name: /^menu$/i }).click();

  const results = await new AxeBuilder({ page })
    .include("header")
    .withTags(wcagAaTags)
    .analyze();
  expect(results.violations).toEqual([]);
});

test("products hub, home band and product pages connect", async ({ page }) => {
  await page.goto("/products/");
  await expect(
    page.getByRole("heading", { level: 1, name: /products we build/i })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Products", exact: true })
  ).toHaveAttribute("aria-current", "page");

  await page.getByRole("link", { name: /^orra\s*,\s*coming soon$/i }).click();
  await expect(page).toHaveURL(/\/products\/orra\/$/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /orra prepares the work\. your people make the call\./i,
    })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Products", exact: true })
  ).toHaveAttribute("aria-current", "true");
  await expect(
    page.getByRole("link", { name: /talk to us about orra/i })
  ).toHaveAttribute("href", calendarUrl);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://elevatedthinking.co/products/orra/"
  );

  await page.goto("/");
  const band = page.getByRole("region", { name: /products we build/i });
  await expect(band.getByRole("link")).toHaveCount(3);
});

test("product cards are one click target with a visible focus ring", async ({
  page,
}) => {
  await page.goto("/products/");
  const card = page.locator(".product-card").first();
  const cardBox = await card.boundingBox();

  // A click near the card's bottom corner, away from the name, still navigates.
  await page.mouse.click(
    cardBox!.x + cardBox!.width - 12,
    cardBox!.y + cardBox!.height - 12
  );
  await expect(page).toHaveURL(/\/products\/routewell\/$/);

  await page.goto("/products/");
  await page.getByRole("link", { name: /^routewell/i }).focus();
  await expect(card).toHaveCSS("border-color", "rgb(193, 74, 17)");
});

test("sitemap lists the products hub and each product page", async ({
  page,
}) => {
  const sitemapText = await (await page.request.get("/sitemap.xml")).text();

  for (const path of ["products", "products/routewell", "products/orra"]) {
    expect(sitemapText).toMatch(
      new RegExp(`<loc>\\s*https://elevatedthinking\\.co/${path}/?\\s*</loc>`)
    );
  }
});

test("sticky header leaves room above in-page targets", async ({ page }) => {
  await page.goto("/");
  const scrollPadding = await page.evaluate(() =>
    Number.parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop
    )
  );
  const headerHeight = await page
    .locator("header")
    .evaluate((element) => element.getBoundingClientRect().height);

  expect(scrollPadding).toBeGreaterThanOrEqual(headerHeight);
});
