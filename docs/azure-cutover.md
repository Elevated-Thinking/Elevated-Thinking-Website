# Azure Cutover

Moves `elevatedthinking.co` from Hostinger hosting to Azure Static Web Apps. The domain registration and DNS stay at Hostinger; only the web records change. Until step 8 the public site is still served by Hostinger.

`<app>` below is the generated name in the Static Web App's URL, `https://<app>.azurestaticapps.net`.

## Rollout

1. **Create the Static Web App** from the migration branch. First confirm this shows the Elevated Thinking tenant:

   ```bash
   az account show --query "{tenant:tenantId, subscription:name}"
   ```

   ```bash
   az deployment sub what-if --location eastus2 --parameters infra/main.bicepparam
   ```

   ```bash
   az deployment sub create --name elevated-thinking-website --location eastus2 --parameters infra/main.bicepparam
   ```

2. **Set the `AZURE_STATIC_WEB_APPS_API_TOKEN` repository secret** (command in the [README](../README.md#required-secret)). Re-run the pull request's workflow and check its preview loads without a login.
3. **Protect `main`:** require `Format and types`, `Unit tests` and `Smoke tests` before merging.
4. **Merge the pull request.** This deploys production to Azure and creates the `v1.3.0` release. Run the checks below on the `azurestaticapps.net` URL.
5. **Prepare DNS in hPanel.**
   - Confirm the domain uses Hostinger's nameservers; otherwise edits there do nothing.
   - Save a copy of every record. Only the `@` and `www` web records change. Leave MX, TXT and other subdomains alone.
   - Lower the TTL on `@` and `www` to 300, then wait out the old TTL.
   - If CAA records exist, allow `digicert.com`, which issues Azure's certificates.
6. **Add the domains in the Static Web App** (Custom domains, Add, other DNS) with **TXT** validation. The live site is unaffected.
   - Validate `elevatedthinking.co` first, then `www.elevatedthinking.co`.
   - Use the TXT host the portal shows. Microsoft's docs disagree for the apex (`@` or `_dnsauth.www`); if validation hangs for an hour, try the other.
7. **Test the domain on Azure before switching.** Continue only on a 200 with a valid certificate:

   ```bash
   curl -sSI --connect-to elevatedthinking.co:443:<app>.azurestaticapps.net:443 https://elevatedthinking.co/
   ```

8. **Switch the records.** Turn off Hostinger's CDN first if it is on.

   | Name  | Remove                    | Add                                                             |
   | ----- | ------------------------- | --------------------------------------------------------------- |
   | `@`   | Existing A / AAAA / ALIAS | CNAME to `<app>.azurestaticapps.net` (hPanel saves it as ALIAS) |
   | `www` | Existing A / CNAME        | CNAME to `<app>.azurestaticapps.net`                            |

9. **Set `elevatedthinking.co` as the default domain** in the Static Web App, only after step 8. This redirects `www` to the apex.

## Checks

Run on the Azure URL after step 4, then on `https://elevatedthinking.co` after step 9.

- `/`, `/about/` and `/polaris/` return 200 with no login; `/about` loads (200, or a 301 to `/about/`); an unknown path returns 404.
- The smoke suite passes:

  ```bash
  PLAYWRIGHT_BASE_URL=https://<app>.azurestaticapps.net npx playwright test
  ```

- Tag and release `v1.3.0` point at the merge commit.
- Look at the `Strict-Transport-Security` header. If it has `includeSubDomains`, confirm every other subdomain works over HTTPS before step 8.
- After step 9: `www` redirects to the apex keeping the path, both certificates are valid, and pull request preview URLs still open.

## Roll back DNS

Unset the default domain and restore the saved `@` and `www` records. Hostinger still serves `v1.2.2`. Recovery takes about one TTL (5 minutes).

## Tear down

### Old preview app

Do this once a pull request preview works on the new Static Web App. Deletion is permanent. List the contents first and continue only if the old Static Web App is all the group holds:

```bash
az resource list --resource-group rg-elevated-thinking-preview --output table
```

```bash
az group delete --name rg-elevated-thinking-preview
```

Then delete the `non-prod-preview` GitHub environment and its secret.

### Hostinger

Do this after two stable weeks.

1. Confirm in hPanel that DNS stays available without a hosting plan.
2. Cancel the **hosting plan only**. Keep the domain registration and DNS.
3. Delete the `prod` GitHub environment with its `HOSTINGER_*` secrets, and revoke the deploy key.
4. Restore normal TTLs on `@` and `www`.
5. Delete this document.
