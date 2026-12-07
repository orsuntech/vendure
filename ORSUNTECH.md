# orsuntech fork of Vendure

Only `@vendure/dashboard` is ours. The store (github.com/orsuntech/orsuntech.com.ua) keeps `@vendure/core`, `common`
and every plugin on the official npm releases, so security fixes arrive with a normal version bump.

- Branch `orsuntech/<major>.<minor>.x` = upstream tag `v<version>` + our dashboard commits (HeroUI theme, layout).
  Commits touch `packages/dashboard` and `scripts/orsuntech` only.
- Release: `scripts/orsuntech/release-dashboard.sh <n>` builds common, core and the dashboard, packs the dashboard and
  publishes it as the asset of release `dashboard-<version>-orsuntech.<n>`. The store depends on that asset URL; the
  lockfile pins its integrity. The package version stays the upstream one, so Vendure's compatibility checks pass.

## Taking a new Vendure version

```bash
git fetch https://github.com/vendure-ecommerce/vendure.git tag v3.7.4 --no-tags
git checkout -b orsuntech/3.7.x-next v3.7.4        # or orsuntech/3.8.x for a minor
git cherry-pick v3.7.3..orsuntech/3.7.x            # our commits only; resolve conflicts in packages/dashboard
scripts/orsuntech/release-dashboard.sh 1
```

Then in the store bump `@vendure/core`, `common` and the other `@vendure/*` packages to the same version, point
`@vendure/dashboard` at the new asset URL, and check `pnpm --filter @orsuntech-ua/api build` before the PR.
Keep the dashboard on exactly the core's version.
