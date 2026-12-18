#!/usr/bin/env bash
# نشر نسخة البناء إلى https://ulum-quran.elwazir.org (خادم ذاتي خلف Cloudflare Access)
set -euo pipefail
cd "$(dirname "$0")/.."

SLUG=ulum-quran
HOST=ssh.elwazir.org
DEST=/mnt/ZFS/elwazir-apps/www/$SLUG

npm ci
# base في vite.config.js نسبي ('./') فيعمل البناء نفسه على الجذر وتحت مسار GitHub Pages
npm run build

OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT
rsync -a --exclude='.*' --exclude='*.map' --exclude='*.env' --exclude='*.pem' --exclude='*.key' dist/ "$OUT/"
[ -f "$OUT/index.html" ] || { echo "index.html missing from build output; refusing to deploy" >&2; exit 1; }

# mktemp is 0700 and macOS rsync has no --chmod: make everything world-readable for Caddy.
chmod -R u=rwX,go=rX "$OUT"
# Refuse symlinks: they could point outside the staged tree once on the server.
links=$(find "$OUT" -type l)
[ -z "$links" ] || { echo "symlinks in staged output; refusing to deploy:" >&2; echo "$links" >&2; exit 1; }

ssh "$HOST" "mkdir -p '$DEST'"
rsync -az --safe-links --delete-excluded --delete --exclude='.*' -e ssh "$OUT/" "$HOST:$DEST/"
echo "Deployed to https://$SLUG.elwazir.org/"
