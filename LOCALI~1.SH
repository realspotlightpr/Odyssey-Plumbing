#!/usr/bin/env bash
# Download every Squarespace-hosted image used by the site into assets/img/
# and rewrite the HTML to point at the local copies.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p assets/img

urls=$(grep -ho 'https://images\.squarespace-cdn\.com/[^"]*' *.html | sort -u)
count=0
for u in $urls; do
  base="${u%%\?*}"                      # strip ?format=
  name=$(basename "$base")
  name=$(echo "$name" | tr -d "'\"" | sed 's/[^A-Za-z0-9._+-]/_/g')
  if [ ! -f "assets/img/$name" ]; then
    echo "· $name"
    curl -fsSL "$u" -o "assets/img/$name" || { echo "  failed: $u"; continue; }
  fi
  esc=$(printf '%s' "$u" | sed 's/[&/\]/\\&/g')
  sed -i.bak "s|$esc|assets/img/$name|g" ./*.html
  count=$((count+1))
done
rm -f ./*.html.bak
echo "Localized $count images into assets/img/"
