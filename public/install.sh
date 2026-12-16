#!/usr/bin/env sh
set -eu

REPO="nitishsingh10/DbWorkspace"
API_URL="https://api.github.com/repos/${REPO}/releases/latest"

echo "Installing DbWorkspace from https://github.com/${REPO}/releases..."

OS="$(uname -s)"
ARCH="$(uname -m)"

case "$OS" in
  Darwin) PLATFORM="macos" ;;
  Linux)  PLATFORM="linux" ;;
  *)
    echo "Unsupported OS for install.sh: $OS"
    echo "For Windows, run in PowerShell: irm https://tools.nitishsingh.in/install.ps1 | iex"
    exit 1
    ;;
esac

case "$ARCH" in
  arm64|aarch64) ARCH_NORM="aarch64" ;;
  x86_64|amd64)  ARCH_NORM="x64" ;;
  *)
    echo "Unsupported architecture: $ARCH"
    exit 1
    ;;
esac

RELEASE_JSON="$(curl -fsSL "$API_URL" 2>/dev/null || true)"
if [ -z "$RELEASE_JSON" ]; then
  echo "Could not fetch release metadata from GitHub Releases."
  echo "Visit https://github.com/${REPO}/releases to download manually."
  exit 1
fi

extract_asset_url() {
  printf '%s' "$RELEASE_JSON" | tr ',' '\n' | grep '"browser_download_url"' | sed -E 's/.*"browser_download_url"[[:space:]]*:[[:space:]]*"([^"]+)".*/\1/' | while read -r url; do
    printf '%s\n' "$url"
  done
}

ASSET_URL=""
if [ "$PLATFORM" = "macos" ]; then
  if [ "$ARCH_NORM" = "aarch64" ]; then
    ASSET_URL="$(extract_asset_url | grep -E '(aarch64|arm64).*\.dmg$' | head -n 1 || true)"
  else
    ASSET_URL="$(extract_asset_url | grep -E '(x64|x86_64).*\.dmg$' | head -n 1 || true)"
  fi
  if [ -z "$ASSET_URL" ]; then
    ASSET_URL="$(extract_asset_url | grep -E '\.dmg$' | head -n 1 || true)"
  fi
elif [ "$PLATFORM" = "linux" ]; then
  ASSET_URL="$(extract_asset_url | grep -E '\.AppImage$' | head -n 1 || true)"
fi

if [ -z "$ASSET_URL" ]; then
  echo "No matching installer binary found for ${PLATFORM}/${ARCH_NORM} yet."
  echo "Check https://github.com/${REPO}/releases or run from source:"
  echo "  git clone https://github.com/${REPO}.git && cd DbWorkspace && pnpm install && pnpm start"
  exit 1
fi

TMP_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

FILE_NAME="$(basename "$ASSET_URL")"
echo "Downloading ${FILE_NAME}..."
curl -fL --progress-bar "$ASSET_URL" -o "${TMP_DIR}/${FILE_NAME}"

BIN_DIR="/usr/local/bin"
if [ ! -w "$BIN_DIR" ]; then
  BIN_DIR="${HOME}/.local/bin"
  mkdir -p "$BIN_DIR"
fi

if [ "$PLATFORM" = "macos" ]; then
  MOUNT_DIR="${TMP_DIR}/mnt"
  mkdir -p "$MOUNT_DIR"
  hdiutil attach -nobrowse -readonly -mountpoint "$MOUNT_DIR" "${TMP_DIR}/${FILE_NAME}" >/dev/null
  APP_PATH="$(find "$MOUNT_DIR" -maxdepth 2 -name '*.app' | head -n 1)"
  if [ -z "$APP_PATH" ]; then
    hdiutil detach "$MOUNT_DIR" -quiet || true
    echo "Could not find .app bundle inside DMG."
    exit 1
  fi
  DEST_APP="/Applications/$(basename "$APP_PATH")"
  rm -rf "$DEST_APP" 2>/dev/null || true
  cp -R "$APP_PATH" /Applications/
  hdiutil detach "$MOUNT_DIR" -quiet || true

  cat > "${BIN_DIR}/dbworkspace" <<'CLI_EOF'
#!/usr/bin/env sh
APP_DIR="/Applications/DbWorkspace.app"
if [ "${1:-}" = "--engine" ] || [ "${1:-}" = "--server" ]; then
  shift
  exec "${APP_DIR}/Contents/MacOS/omni-node" "${APP_DIR}/Contents/Resources/engine/server/index.mjs" "$@"
fi
if [ "${1:-}" = "--help" ] || [ "${1:-}" = "-h" ]; then
  echo "DbWorkspace CLI"
  echo "Usage:"
  echo "  dbworkspace           Launch DbWorkspace desktop application"
  echo "  dbworkspace --engine  Run local database engine server in terminal (127.0.0.1:4310)"
  exit 0
fi
exec open -a "$APP_DIR" "$@"
CLI_EOF
  chmod +x "${BIN_DIR}/dbworkspace"
  echo "Installed DbWorkspace to ${DEST_APP}"
  echo "CLI launcher installed at ${BIN_DIR}/dbworkspace"
  echo "First open on macOS: if Gatekeeper prompts, right-click DbWorkspace.app -> Open."
else
  INSTALL_DIR="${HOME}/.local/share/dbworkspace"
  mkdir -p "$INSTALL_DIR"
  DEST_IMG="${INSTALL_DIR}/DbWorkspace.AppImage"
  mv "${TMP_DIR}/${FILE_NAME}" "$DEST_IMG"
  chmod +x "$DEST_IMG"
  cat > "${BIN_DIR}/dbworkspace" <<CLI_EOF
#!/usr/bin/env sh
exec "${DEST_IMG}" "\$@"
CLI_EOF
  chmod +x "${BIN_DIR}/dbworkspace"
  echo "Installed DbWorkspace to ${DEST_IMG}"
  echo "CLI launcher installed at ${BIN_DIR}/dbworkspace"
fi

echo "Done! Run 'dbworkspace' to launch."
