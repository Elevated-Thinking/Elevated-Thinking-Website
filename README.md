# Elevated Thinking Website

Static Vite + React + TypeScript site with Tailwind bundled through Vite.

## Requirements

- Node.js 22 (the version CI and Azure build with)
- npm

## Local Development

Install dependencies and start Vite:

```bash
npm install
npm run dev
```

Vite prints the local URL, usually `http://localhost:5173`.

Useful local checks:

```bash
npm run format:check
npm run typecheck
npm run test:unit
npm run test:smoke
```

Use `npm run format` to apply Prettier formatting. Smoke tests use Playwright Chromium; if the browser runtime is missing locally, run:

```bash
npx playwright install --with-deps chromium
```

Formatting is enforced before commit with `.githooks/pre-commit`. `npm install` runs `prepare`, which configures Git to use that hooks directory.

### Preview The Production Build Locally

This only builds and serves the production bundle on your machine. It does not deploy to production.

```bash
npm run build
npm run preview
```

The production bundle is written to `dist/`.

## Hosting And Deployment

The site runs on Azure Static Web Apps. [`infra/`](infra/) holds the Bicep templates, and DNS for `elevatedthinking.co` is managed at Hostinger.

| Workflow                    | File                                          | Runs on                                     |
| --------------------------- | --------------------------------------------- | ------------------------------------------- |
| Checks                      | `.github/workflows/checks.yml`                | Every pull request and every push to `main` |
| Azure Static Web Apps CI/CD | `.github/workflows/azure-static-web-apps.yml` | Every pull request and every push to `main` |

- **Production:** merging to `main` deploys.
- **Previews:** each pull request gets its own temporary URL, posted as a comment and removed when the pull request closes. Preview URLs are public.
- **Releases:** merging a version bump creates the tag and GitHub release. See [docs/releases.md](docs/releases.md).
- **Rollback:** revert the pull request on `main`.

See [docs/ci-cd-strategy.md](docs/ci-cd-strategy.md) for details and limits, and [docs/azure-cutover.md](docs/azure-cutover.md) for the move from Hostinger.

### Required Secret

| Name                              | Where             | Value                                         |
| --------------------------------- | ----------------- | --------------------------------------------- |
| `AZURE_STATIC_WEB_APPS_API_TOKEN` | Repository secret | Deployment token for the Azure Static Web App |

To set or replace it without displaying the token:

```bash
az staticwebapp secrets list \
  --name elevated-thinking-website-swa \
  --resource-group rg-elevated-thinking-website \
  --query properties.apiKey --output tsv |
  gh secret set AZURE_STATIC_WEB_APPS_API_TOKEN --repo Elevated-Thinking/Elevated-Thinking-Website
```

### Infrastructure Changes

Edit `infra/`, then preview and apply with the Azure CLI:

```bash
az deployment sub what-if --location eastus2 --parameters infra/main.bicepparam
```

```bash
az deployment sub create --name elevated-thinking-website --location eastus2 --parameters infra/main.bicepparam
```

## Design system

The site uses the brand tokens and self-hosted fonts from the Elevated design system
([Elevated-Thinking/Elevated-Design-System](https://github.com/Elevated-Thinking/Elevated-Design-System)).
That repo is private, so the generated files are vendored in `src/design-system/`, with the
synced version in `src/design-system/VERSION.json`. Never edit that folder by hand.

To update, check out a release of the design system next to this repo and sync:

```sh
git clone --depth 1 --branch vX.Y.Z https://github.com/Elevated-Thinking/Elevated-Design-System ../elevated-design-system
node scripts/sync-design-system.mjs ../elevated-design-system
```

`src/styles.css` maps the site's own color names (`--color-primary`, `--color-text-muted` and
so on) to the kit's semantic tokens, and Tailwind's `font-sans` and `font-heading` to Source
Sans 3 and Manrope. The site is light-only (`data-theme="light"` on `<html>`), so the kit's
dark theme never applies.
