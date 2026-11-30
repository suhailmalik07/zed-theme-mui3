#!/usr/bin/env bash
# Installs the M3 typefaces (SIL Open Font License) from github.com/google/fonts
# into ~/Library/Fonts (macOS) or ~/.local/share/fonts (Linux).
set -euo pipefail
case "$(uname)" in
  Darwin) DEST="$HOME/Library/Fonts" ;;
  *) DEST="$HOME/.local/share/fonts" ;;
esac
mkdir -p "$DEST"
BASE="https://raw.githubusercontent.com/google/fonts/main/ofl"
for f in \
  "googlesansflex/GoogleSansFlex[ROND,opsz,slnt,wdth,wght].ttf" \
  "googlesanscode/GoogleSansCode[wght].ttf" \
  "googlesanscode/GoogleSansCode-Italic[wght].ttf"; do
  name="$(basename "$f")"
  url="$BASE/$(printf '%s' "$f" | sed 's/\[/%5B/g; s/\]/%5D/g; s/,/%2C/g')"
  echo "Downloading $name"
  curl -fsSL "$url" -o "$DEST/$name"
done
[ "$(uname)" = Darwin ] || fc-cache -f >/dev/null 2>&1 || true
echo "Installed to $DEST. Restart Zed (when convenient) so it picks up new fonts."
