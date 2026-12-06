#!/usr/bin/env bash
# MOTION-STUDIO one-line install for macOS:
#   curl -fsSL https://raw.githubusercontent.com/C0dex-X/motion-studio/main/install/get.sh | bash
# Downloads the pinned release into ~/Desktop/MOTION-STUDIO and starts the installer. Never overwrites an existing studio.
set -euo pipefail
OWNER="C0dex-X"; REPO="motion-studio"; VERSION="v2.1.0"
DEST="$HOME/Desktop/MOTION-STUDIO"
if [ -e "$DEST" ]; then
  echo "A MOTION-STUDIO folder already exists, so it won't be touched. Installing the new version next to it."
  DEST="$HOME/Desktop/MOTION-STUDIO-$VERSION"
  [ -e "$DEST" ] && { echo "$DEST already exists. Nothing changed."; exit 1; }
fi
TMP="$(mktemp -d)"
echo "Downloading MOTION-STUDIO $VERSION …"
curl -fsSL --retry 5 -o "$TMP/studio.zip" "https://github.com/$OWNER/$REPO/archive/refs/tags/$VERSION.zip"
unzip -q "$TMP/studio.zip" -d "$TMP/x"
mv "$TMP/x/"* "$DEST"
echo "Studio files are in $DEST"
# reattach the terminal so the installer can ask questions when piped from curl
bash "$DEST/install/macos.sh" < /dev/tty
