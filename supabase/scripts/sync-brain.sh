#!/usr/bin/env bash
# Copies docs/krishna_brain_v3.md into the converse function directory so
# the function bundle is self-contained at deploy time. Run this before
# `supabase functions deploy converse` (the README docs the order).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
SRC="$ROOT/docs/krishna_brain_v3.md"
DST="$ROOT/supabase/functions/converse/brain.md"

if [[ ! -f "$SRC" ]]; then
  echo "error: $SRC not found" >&2
  exit 1
fi

mkdir -p "$(dirname "$DST")"
cp "$SRC" "$DST"
echo "synced brain → $DST"
