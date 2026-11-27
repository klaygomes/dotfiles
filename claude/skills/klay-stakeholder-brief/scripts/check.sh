#!/usr/bin/env bash
# Checks a built brief against the two-page budget and renders page 1 for a visual check.
# Usage: check.sh <brief.docx>
set -euo pipefail

DOCX="$1"
MAX_WORDS="${MAX_WORDS:-420}"
OUT_DIR="$(dirname "$DOCX")"

WORDS=$(textutil -convert txt -stdout "$DOCX" | wc -w | tr -d ' ')
EMDASH=$(textutil -convert txt -stdout "$DOCX" | grep -c "—" || true)
IMAGES=$(unzip -l "$DOCX" | grep -cE "word/media/.+" || true)

echo "words: $WORDS (budget $MAX_WORDS, lower it by about 120 per full-width image)"
echo "images: $IMAGES"
echo "em dashes: $EMDASH"

rm -f "$OUT_DIR/$(basename "$DOCX").png"
qlmanage -t -s 1400 -o "$OUT_DIR" "$DOCX" >/dev/null 2>&1 || true
[ -f "$OUT_DIR/$(basename "$DOCX").png" ] && echo "page 1: $OUT_DIR/$(basename "$DOCX").png"

STATUS=0
[ "$WORDS" -le "$MAX_WORDS" ] || { echo "FAIL: over the word budget, cut text" >&2; STATUS=1; }
[ "$EMDASH" -eq 0 ] || { echo "FAIL: em dashes found" >&2; STATUS=1; }
exit $STATUS
