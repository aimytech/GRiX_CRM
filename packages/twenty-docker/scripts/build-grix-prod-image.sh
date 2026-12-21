#!/usr/bin/env bash
set -euo pipefail

# Build linux/amd64 production image for GRiX staging (slow on Apple Silicon → lingui extract skipped in Docker).
#
# Usage (from repo root):
#   bash packages/twenty-docker/scripts/build-grix-prod-image.sh
#   TAG=grix-stg-custom bash packages/twenty-docker/scripts/build-grix-prod-image.sh
#
# Requires: Docker (Colima profile x86build on Mac: colima start -p x86build && docker context use colima-x86build)

REPO_ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$REPO_ROOT"

TAG="${TAG:-grix-stg-$(date +%Y%m%d)}"
PLATFORM="${PLATFORM:-linux/amd64}"

if [[ ! -d node_modules ]] || [[ ! -x node_modules/.bin/nx ]]; then
  echo "Run 'yarn install' at repo root first." >&2
  exit 1
fi

run_nx() {
  yarn nx "$@"
}

echo "==> Host pre-build (lingui compile + front bundle in build/)"
run_nx build twenty-shared --skip-nx-cache
run_nx run twenty-front:lingui:compile
run_nx run twenty-server:lingui:compile
run_nx run twenty-emails:lingui:compile
NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=8192}" run_nx build twenty-front

echo "==> Docker image twenty:${TAG} (${PLATFORM})"
DOCKER_BUILDKIT=1 docker build \
  --platform "$PLATFORM" \
  --build-arg SKIP_LINGUI_EXTRACT=true \
  --target twenty \
  -f packages/twenty-docker/twenty/Dockerfile \
  -t "twenty:${TAG}" \
  .

echo "==> Done. Export for staging:"
echo "    docker save twenty:${TAG} | gzip > twenty-${TAG}.tar.gz"