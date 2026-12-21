#!/usr/bin/env bash
set -euo pipefail

# Build GRiX image (arm64 on Apple Silicon) and run at http://localhost:3010
#
# Usage from repo root:
#   bash packages/twenty-docker/scripts/run-grix-local-3010.sh
#   bash packages/twenty-docker/scripts/run-grix-local-3010.sh --no-build   # only compose up

REPO_ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
DOCKER_DIR="$REPO_ROOT/packages/twenty-docker"
cd "$REPO_ROOT"

NO_BUILD=false
if [[ "${1:-}" == "--no-build" ]]; then
  NO_BUILD=true
fi

if ! command -v docker >/dev/null; then
  echo "Docker required. Start Colima: colima start --cpu 4 --memory 10" >&2
  exit 1
fi

docker context use colima >/dev/null 2>&1 || true
colima status >/dev/null 2>&1 || colima start --cpu 4 --memory 10

ENV_FILE="$DOCKER_DIR/.env.grix-local"
if [[ ! -f "$ENV_FILE" ]]; then
  ENC_KEY="$(openssl rand -base64 32)"
  cat >"$ENV_FILE" <<EOF
TAG=grix-local
SERVER_URL=http://localhost:3010
STORAGE_TYPE=local
PG_DATABASE_PASSWORD=postgres
ENCRYPTION_KEY=${ENC_KEY}
APP_SECRET=$(openssl rand -base64 32)
DISABLE_DB_MIGRATIONS=
DISABLE_CRON_JOBS_REGISTRATION=
EOF
  echo "Created $ENV_FILE"
fi

if [[ "$NO_BUILD" == "false" ]]; then
  if [[ ! -d node_modules/.bin/nx ]]; then
    echo "==> yarn install"
    yarn install
  fi
  TAG=grix-local PLATFORM=linux/arm64 bash "$DOCKER_DIR/scripts/build-grix-prod-image.sh"
fi

cd "$DOCKER_DIR"
docker compose -f docker-compose.yml -f docker-compose.grix-local.yml --env-file .env.grix-local up -d --wait

echo ""
echo "GRiX local: http://localhost:3010"
echo "Adminer:      http://localhost:8081"
echo "Logs:         docker compose -f docker-compose.yml -f docker-compose.grix-local.yml logs -f server"