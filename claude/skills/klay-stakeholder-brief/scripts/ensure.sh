#!/usr/bin/env bash
# Installs the pinned docx package once, outside any repository.
set -euo pipefail

DOCX_VERSION="9.5.1"
HOME_DIR="${KLAY_BRIEF_HOME:-$HOME/.local/share/klay-stakeholder-brief}"

if [ -f "$HOME_DIR/node_modules/docx/package.json" ] &&
  grep -q "\"version\": \"$DOCX_VERSION\"" "$HOME_DIR/node_modules/docx/package.json"; then
  echo "$HOME_DIR"
  exit 0
fi

if [ -s "$HOME/.nvm/nvm.sh" ] && ! command -v node >/dev/null 2>&1; then
  export NVM_DIR="$HOME/.nvm"
  . "$NVM_DIR/nvm.sh"
fi

command -v node >/dev/null 2>&1 || { echo "node is required" >&2; exit 1; }

mkdir -p "$HOME_DIR"
npm install --silent --no-audit --no-fund --prefix "$HOME_DIR" "docx@$DOCX_VERSION" >&2
echo "$HOME_DIR"
