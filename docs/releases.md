# Releases And Tags

`package.json` holds the version, and merging a version bump to `main` is a release. Nobody pushes tags by hand.

## Make a release

1. In the pull request, bump the version and commit the result:

   ```bash
   npm version minor --no-git-tag-version
   ```

2. Merge. The workflow deploys, then creates the tag `vX.Y.Z` on that commit and a GitHub release with generated notes.

| Bump    | Use for                                       |
| ------- | --------------------------------------------- |
| `patch` | Fixes, copy edits, styling                    |
| `minor` | New pages, sections or features               |
| `major` | Redesign, or changes that break existing URLs |

## Rules

- The tag is created only after the deployment succeeds, so every tag has been live.
- A merge without a bump, such as docs or dependency updates, still deploys but creates no release. It appears in the next release's notes.
- Deployments to production run one at a time. If several merges queue up, only the newest waiting one deploys, so a version it supersedes never goes live and gets no release.
- If two pull requests pick the same version, the second merge creates no release. Bump again in the next pull request.
- Never move or delete a tag.

## Roll back

Revert the pull request on `main`, set the version to a new patch above the latest release, and merge. Do not reuse the old version number: its tag already exists.

Tags up to `v1.2.2` were deployed to Hostinger. `v1.3.0` is the first Azure release.
