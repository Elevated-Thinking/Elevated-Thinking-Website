# Test Plan

## Goals

- Catch regressions early with fast unit tests.
- Verify that the built site can load and render key user-facing content.
- Gate merges to `main`, which deploy production, on passing tests.

## Test Suites

### Jest Unit Tests

- Framework: `jest` + `@testing-library/react` + `@swc/jest`
- Scope:
  - Component-level rendering checks
  - Content and structural assertions for key sections
  - Minimum 60% global coverage for statements, branches, functions, and lines
- Location: `tests/unit/*.test.ts` and `tests/unit/*.test.tsx`
- Command:
  - Local: `npm run test:unit`
  - CI: `npm run test:unit -- --coverage`

### Playwright UI Smoke Tests

- Framework: `@playwright/test` (Chromium project)
- Scope:
  - App boot and route load
  - Hero and core CTA content visible
  - Primary navigation and contact anchors visible
  - WCAG A/AA accessibility scan with `@axe-core/playwright`
- Location: `tests/smoke/*.spec.ts`
- Command:
  - Local and CI: `npm run test:smoke`
- Browser install:
  - Local: run `npx playwright install --with-deps chromium` before smoke tests when the browser is not already installed
  - CI: run `npx playwright install --with-deps chromium` before smoke tests
- Playwright model:
  - `@playwright/test` is a project dependency
  - Browser binaries are runtime assets provisioned for the matching Playwright version

## Workflow Gates

`.github/workflows/checks.yml` runs on every pull request and every push to `main`:

1. `Format and types`: `npm run format:check` and `npm run typecheck`
2. `Unit tests`: `npm run test:unit -- --coverage`
3. `Smoke tests`: `npm run test:smoke`

Branch protection on `main` should require all three, because the deployment does not wait for them. See [ci-cd-strategy.md](ci-cd-strategy.md).

To run the smoke tests against a deployed site, such as a pull request preview:

```bash
PLAYWRIGHT_BASE_URL=<url> npx playwright test
```
