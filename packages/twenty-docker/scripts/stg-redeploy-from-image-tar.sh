#!/usr/bin/env bash
set -euo pipefail

# Run on Ubuntu staging (e.g. deploy dir /var/www/twenty).
#
# Usage:
#   sudo bash stg-redeploy-from-image-tar.sh /tmp/twenty-grix-stg-20251116.tar.gz grix-stg-20251116
#
# Expects: docker-compose.yml + .env in the current directory (or set DEPLOY_DIR).
# .env should include SERVER_URL=https://crm.dev.grixsales.com and image tag via TAG=.

DEPLOY_DIR="${DEPLOY_DIR:-$(pwd)}"
TAR_PATH="${1:?path to .tar.gz from docker save}"
IMAGE_TAG="${2:?docker image tag, e.g. grix-stg-20251116}"

cd "$DEPLOY_DIR"

if [[ ! -f docker-compose.yml ]]; then
  echo "No docker-compose.yml in $DEPLOY_DIR" >&2
  exit 1
fi

echo "==> Backup Postgres"
docker compose exec -T db pg_dumpall -U postgres > "backup-$(date +%Y%m%d-%H%M).sql"

echo "==> Load image"
gunzip -c "$TAR_PATH" | docker load

if grep -q '^TAG=' .env 2>/dev/null; then
  sed -i.bak "s/^TAG=.*/TAG=${IMAGE_TAG}/" .env
else
  echo "TAG=${IMAGE_TAG}" >> .env
fi

# Ensure compose uses local image name (not twentycrm/twenty from upstream sample).
if grep -q 'twentycrm/twenty' docker-compose.yml; then
  echo "Warning: docker-compose.yml still references twentycrm/twenty — set image: twenty:\${TAG} for server and worker."
fi

echo "==> Recreate app containers (DB volumes kept; migrations run on server start)"
docker compose up -d

echo "==> Health (adjust port if compose maps 3031:3000)"
curl -sf "http://127.0.0.1:${STG_HTTP_PORT:-3031}/healthz" && echo " healthz OK" || echo "Check proxy/port; see: docker compose logs server --tail 50"