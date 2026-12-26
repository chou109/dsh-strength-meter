#!/usr/bin/env bash
# DshStrengthMeter installer (macOS / Linux / WSL) - no npm, no build required.
#
#   bash <(curl -fsSL https://raw.githubusercontent.com/chou109/dsh-strength-meter/main/install.sh)
#
# or, from a local checkout:
#   bash install.sh --source /path/to/dsh-strength-meter
#
# It does three things:
#   1. get the source (git clone, or zip download when git is missing)
#   2. symlink it into the profile's node_modules
#   3. register dsh-strength-meter in cordis.patch.yml (idempotent - safe to re-run)
#
# Usage: install.sh [--source URL|path] [--version vX.Y.Z|main|latest]
#                   [--dsh-home DIR] [--profile NAME]

set -euo pipefail

SOURCE="https://github.com/chou109/dsh-strength-meter"
VERSION="latest"
DSH_HOME="${DSH_HOME:-$HOME/.dsh}"
PROFILE="web"

while [ $# -gt 0 ]; do
  case "$1" in
    --source)  SOURCE="$2";  shift 2 ;;
    --version) VERSION="$2"; shift 2 ;;
    --dsh-home) DSH_HOME="$2"; shift 2 ;;
    --profile) PROFILE="$2"; shift 2 ;;
    *) echo "unknown option: $1" >&2; exit 1 ;;
  esac
done

PLUGIN="dsh-strength-meter"
NODE_MODULES="$DSH_HOME/profiles/$PROFILE/node_modules"
LINK_PATH="$NODE_MODULES/$PLUGIN"
PATCH_FILE="$DSH_HOME/profiles/$PROFILE/cordis.patch.yml"
PLUGINS_DIR="$DSH_HOME/plugins"
CLONE_DIR="$PLUGINS_DIR/$PLUGIN"

[ -d "$DSH_HOME" ] || { echo "DSH home not found: $DSH_HOME (override with --dsh-home)" >&2; exit 1; }

echo "[1/3] Getting plugin source..."
case "$SOURCE" in
  https://*|http://*|git@*|ssh://*|github:*)
    REPO_URL="${SOURCE%/}"
    if [ "$VERSION" = "latest" ]; then
      TAG="$(git ls-remote --tags --refs "$REPO_URL" 2>/dev/null | tail -n1 | awk '{print $2}' | sed 's|refs/tags/||' || true)"
      if [ -n "$TAG" ]; then REF="$TAG"; else REF="main"; fi
    else
      REF="$VERSION"
    fi
    mkdir -p "$PLUGINS_DIR"
    if command -v git >/dev/null 2>&1; then
      rm -rf "$CLONE_DIR"
      git clone --depth 1 --branch "$REF" "$REPO_URL" "$CLONE_DIR"
    else
      ZIP="$PLUGINS_DIR/dsh-strength-meter-plugin.zip"
      curl -fsSL -o "$ZIP" "$REPO_URL/archive/refs/heads/$REF.tar.gz"
      rm -rf "$PLUGINS_DIR/dsh-strength-meter-plugin-extract" "$CLONE_DIR"
      mkdir -p "$PLUGINS_DIR/dsh-strength-meter-plugin-extract"
      tar -xzf "$ZIP" -C "$PLUGINS_DIR/dsh-strength-meter-plugin-extract"
      mv "$PLUGINS_DIR/dsh-strength-meter-plugin-extract"/*/ "$CLONE_DIR"
      rm -f "$ZIP"
    fi
    SRC="$CLONE_DIR"
    ;;
  *)
    SRC="$(cd "$SOURCE" && pwd)"
    ;;
esac

[ -f "$SRC/lib/client.js" ] || { echo "lib/client.js not found - the repo must include the pre-built bundle: $SRC" >&2; exit 1; }

echo "[2/3] Linking -> $LINK_PATH"
mkdir -p "$NODE_MODULES"
[ -L "$LINK_PATH" ] && rm "$LINK_PATH"
[ ! -e "$LINK_PATH" ] || { echo "Existing package at $LINK_PATH. Update it with the DSH plugin manager." >&2; exit 1; }
ln -s "$SRC" "$LINK_PATH"

echo "[3/3] Registering in $PATCH_FILE"
ENTRY=$'- insert:\n    - id: dsh-strength-meter\n      name: \'dsh-strength-meter\''
if [ -f "$PATCH_FILE" ] && grep -qE '^[[:space:]]*-[[:space:]]+id:[[:space:]]*dsh-strength-meter[[:space:]]*$' "$PATCH_FILE"; then
  echo "  already registered, skip."
else
  mkdir -p "$(dirname "$PATCH_FILE")"
  if [ -f "$PATCH_FILE" ] && [ -s "$PATCH_FILE" ]; then
    { sed '/^\[[[:space:]]*\][[:space:]]*$/d' "$PATCH_FILE"; echo; echo "$ENTRY"; } > "$PATCH_FILE.tmp"
    mv "$PATCH_FILE.tmp" "$PATCH_FILE"
  else
    printf '%s\n' "$ENTRY" > "$PATCH_FILE"
  fi
fi

echo
echo "Done. Reload the Web UI; if Usage stats does not appear, restart the dsh web process."
