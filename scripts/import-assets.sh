#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "Usage: bash scripts/import-assets.sh /path/to/Night-Drive-Game-assets-only.zip" >&2
  exit 2
fi

archive=$(realpath -- "$1")
if [[ ! -f "$archive" ]]; then
  echo "Archive not found: $archive" >&2
  exit 1
fi
if ! command -v unzip >/dev/null 2>&1 || ! command -v sha256sum >/dev/null 2>&1; then
  echo "This script needs unzip and sha256sum." >&2
  exit 1
fi

root=$(git -C "$(dirname "$0")/.." rev-parse --show-toplevel)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

unzip -q "$archive" -d "$tmp"
if [[ ! -f "$tmp/assets/city/building-type-g.glb" || ! -f "$tmp/ASSET-MANIFEST.sha256" ]]; then
  echo "This archive does not look like the Night Drive asset pack." >&2
  exit 1
fi

echo "Verifying asset archive..."
(cd "$tmp" && sha256sum -c ASSET-MANIFEST.sha256)

mkdir -p "$root/assets"
cp -a "$tmp/assets/." "$root/assets/"

count=$(find "$root/assets" -type f | wc -l)
echo
echo "Copied assets into: $root/assets"
echo "Files now present: $count"
echo
echo "Next, review and commit them:"
echo "  cd \"$root\""
echo "  git add assets/"
echo "  git status --short"
echo "  git commit -m \"Add complete game assets\""
echo "  git push origin main"
