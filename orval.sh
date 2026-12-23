#!/bin/sh
# Regenerates an API client from a Swagger spec.
# Usage: sh orval.sh <folder under api/> <spec URL>, e.g. sh orval.sh service http://localhost:4000/api-json
#
# The downloaded spec is normalized first (scripts/normalize-api-spec.mjs), so the result is the same
# whichever API served it, local or production, and the diff holds only what changed in the API.
set -e

ROOT="$(pwd)"
SPEC="api/$1/api.config.json"
DOWNLOAD="$(mktemp)"
trap 'rm -f "$DOWNLOAD"' EXIT

# Downloaded to a temporary file: a failed download must not empty the committed spec.
wget -q -O "$DOWNLOAD" "$2" || {
  echo "orval.sh: could not download $2" >&2
  exit 1
}
node "$ROOT/scripts/normalize-api-spec.mjs" "$DOWNLOAD" "$SPEC"

cd "api/$1"
# pnpm exec only looks in the current folder, so call the root bin directly
"$ROOT/node_modules/.bin/orval"
cd "$ROOT"
pnpm run lint:fix
