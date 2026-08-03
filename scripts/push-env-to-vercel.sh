#!/usr/bin/env bash
# Push env vars from a local file into the currently linked Vercel project.
#
# Usage:
#   1. Fill in the blanks in .env.migration.local
#   2. Link this repo to the NEW team's project:
#        vercel link
#   3. Run:
#        ./scripts/push-env-to-vercel.sh .env.migration.local
#
# Adds every non-empty key to Production and Preview. Values are piped from the
# file straight into the Vercel CLI, so nothing is echoed to the terminal or
# stored in shell history.
#
# Safe to re-run: existing keys are removed first, then re-added.

set -euo pipefail

FILE="${1:-.env.migration.local}"
ENVIRONMENTS=("production" "preview")

if [ ! -f "$FILE" ]; then
  echo "No such file: $FILE" >&2
  exit 1
fi

echo "Target project:"
vercel project ls >/dev/null 2>&1 || { echo "Run 'vercel link' first." >&2; exit 1; }

MISSING=()
PUSHED=0

while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in ''|'#'*) continue ;; esac
  key="${line%%=*}"
  value="${line#*=}"
  # Strip surrounding quotes if present.
  value="${value%\"}"; value="${value#\"}"
  value="${value%\'}"; value="${value#\'}"

  if [ -z "$value" ]; then
    MISSING+=("$key")
    continue
  fi

  for env in "${ENVIRONMENTS[@]}"; do
    vercel env rm "$key" "$env" --yes >/dev/null 2>&1 || true
    printf '%s' "$value" | vercel env add "$key" "$env" >/dev/null 2>&1
  done
  echo "  pushed  $key"
  PUSHED=$((PUSHED + 1))
done < "$FILE"

echo
echo "$PUSHED variable(s) pushed to: ${ENVIRONMENTS[*]}"

if [ ${#MISSING[@]} -gt 0 ]; then
  echo
  echo "Skipped (still empty in $FILE):"
  for k in "${MISSING[@]}"; do echo "  - $k"; done
  echo "Fill these in and re-run."
  exit 1
fi

echo
echo "Done. Next: vercel --prod, then delete $FILE"
