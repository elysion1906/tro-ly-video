#!/usr/bin/env bash
set -euo pipefail

echo "=== CAI DAT PLUGIN TRO LY DUNG VIDEO (v3.0) ==="
if ! command -v node >/dev/null 2>&1; then
  echo "[LOI] May chua cai Node.js (>= 20). Vui long cai Node.js roi chay lai."
  exit 1
fi

echo "Da tim thay Node.js $(node -v)"
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="${HOME}/.gemini/config/plugins/tro-ly-dung-video"

echo "[1/3] Sao chep ma nguon plugin vao: ${DEST}"
mkdir -p "${DEST}"
if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete --exclude '.git' --exclude 'node_modules' --exclude '__pycache__' "${SRC}/" "${DEST}/"
else
  cp -R "${SRC}/." "${DEST}/"
  rm -rf "${DEST}/.git" "${DEST}/node_modules" "${DEST}/server/__pycache__"
fi

echo "[2/3] Cai dat thu vien Node.js..."
cd "${DEST}"
npm install --omit=dev

echo "[3/3] Kiem tra cu phap may chu MCP..."
node --check server/index.mjs

echo ""
echo "=== HOAN TAT! ==="
echo "Hay mo Antigravity -> muc Plugins -> bat 'Tro Ly Dung Video' de su dung ngay."
