#!/usr/bin/env bash
# Build @vendure/dashboard from this fork and publish it as a GitHub release asset of orsuntech/vendure.
# Usage: scripts/orsuntech/release-dashboard.sh <n>   -> tag dashboard-<upstream version>-orsuntech.<n>
set -euo pipefail
n="${1:?release number, e.g. 1}"
root="$(cd "$(dirname "$0")/../.." && pwd)"
version="$(node -p "require('$root/packages/dashboard/package.json').version")"
tag="dashboard-${version}-orsuntech.${n}"
cd "$root"
npx -y bun install
(cd packages/common && npx -y bun run build)
(cd packages/core && npx -y bun run build)
(cd packages/dashboard && npx -y bun run build)
out="$(mktemp -d)"
(cd packages/dashboard && npm pack --pack-destination "$out" >/dev/null)
asset="$out/vendure-dashboard-${version}-orsuntech.${n}.tgz"
mv "$out"/vendure-dashboard-*.tgz "$asset"
git tag -a "$tag" -m "$tag"
git push origin "$tag"
gh release create "$tag" "$asset" --repo orsuntech/vendure --title "$tag" \
  --notes "@vendure/dashboard ${version} with orsuntech patches (branch $(git rev-parse --abbrev-ref HEAD), $(git rev-parse --short HEAD)). Core is not forked."
echo "https://github.com/orsuntech/vendure/releases/download/${tag}/$(basename "$asset")"
