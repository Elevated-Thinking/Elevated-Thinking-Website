# CI/CD Strategy

Two workflows, one Azure Static Web App.

| Workflow                    | Trigger                                | Answers                                 |
| --------------------------- | -------------------------------------- | --------------------------------------- |
| `checks.yml`                | every pull request, every push to main | Is this code good?                      |
| `azure-static-web-apps.yml` | every pull request, every push to main | What does it look like, and is it live? |

`azure-static-web-apps.yml` is the standard Azure workflow plus one `release` job. Prefer keeping it standard over adding custom steps.

## Production

A push to `main` deploys production. The deployment does not wait for `Checks`, so branch protection on `main` must require these three jobs before merging:

- `Format and types`
- `Unit tests`
- `Smoke tests`

Azure builds the site and picks the Node version from `engines` in `package.json`. Keep it in step with `NODE_VERSION` in `checks.yml`.

After a successful deployment, the `release` job tags the commit if `package.json` has a new version. See [releases.md](releases.md).

## Previews

Each pull request gets a staging environment at its own URL. Azure comments the link on the pull request and removes the environment when it closes.

- **Previews are public.** Anyone with the URL can open one, so keep confidential content out of pull requests.
- **Three at a time.** The Free plan allows three staging environments. A fourth pull request's deployment fails until another one closes; re-run it then.
- **Fork and Dependabot pull requests build but do not deploy,** because GitHub does not give them the deployment token.

## Site configuration

There is deliberately no `staticwebapp.config.json`; Azure's defaults apply. If one is added to `public/`, it also applies to production. A route with `allowedRoles` would put the public site behind a login.

The `www` to apex redirect comes from the default domain setting on the Static Web App.
