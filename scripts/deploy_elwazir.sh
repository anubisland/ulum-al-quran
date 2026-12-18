#!/usr/bin/env bash
# نشر نسخة البناء إلى https://ulum-quran.elwazir.org (خادم ذاتي خلف Cloudflare Access)
set -euo pipefail
cd "$(dirname "$0")/.."

SLUG=ulum-quran
HOST=admin@ssh.elwazir.org
DEST=/mnt/ZFS/elwazir-apps/www/$SLUG
SSH='ssh -o ProxyCommand="cloudflared access ssh --hostname %h"'

npm ci
# base في vite.config.js نسبي ('./') فيعمل البناء نفسه على الجذر وتحت مسار GitHub Pages
npm run build

OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT
rsync -a --exclude='.*' --exclude='*.map' --exclude='*.env' --exclude='*.pem' --exclude='*.key' dist/ "$OUT/"
[ -f "$OUT/index.html" ] || { echo "index.html missing from build output; refusing to deploy" >&2; exit 1; }

eval "$SSH" "$HOST" "mkdir -p '$DEST'"
rsync -az --delete --exclude='.*' -e "$SSH" "$OUT/" "$HOST:$DEST/"
echo "Deployed to https://$SLUG.elwazir.org/"
