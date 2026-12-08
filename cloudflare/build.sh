#!/usr/bin/env bash
# Copies the website files (only files saved in git) into dist/, which is what Cloudflare uploads.
set -euo pipefail
cd "$(dirname "$0")/.."

mkdir -p dist
# empty the old copy first, so deleted files do not linger
find ./dist -mindepth 1 -delete

git ls-files -z \
  | grep -zvE '^(cloudflare/|wrangler\.jsonc$|README\.md$|PRODUCT\.md$|CNAME$|\.gitignore$|\.nojekyll$)' \
  | xargs -0 -I{} cp --parents -- {} dist/

# Keep the temporary *.workers.dev copy out of Google (does nothing on jiebuilds.com).
printf 'https://:project.:account.workers.dev/*\n  X-Robots-Tag: noindex\n' > dist/_headers

echo "dist/ ready: $(find dist -type f | wc -l) files, $(du -sh dist | cut -f1)"
