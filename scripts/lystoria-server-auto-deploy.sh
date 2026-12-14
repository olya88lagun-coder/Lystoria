#!/usr/bin/env bash
# Runs on the Timeweb VPS (installed to /opt/lystoria/bin/auto-deploy.sh).
# Polls GitHub main, prefers GHCR images, falls back to local docker build.
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/lystoria}"
REPO_URL="${REPO_URL:-https://github.com/olya88lagun-coder/Lystoria.git}"
BRANCH="${BRANCH:-main}"
OWNER="${GHCR_OWNER:-olya88lagun-coder}"
STATE_FILE="${APP_DIR}/.deployed-sha"
LOCK_FILE="${APP_DIR}/.auto-deploy.lock"
LOG_TAG="lystoria-auto-deploy"
# Abort early when the root filesystem is almost full (percent used).
MIN_FREE_PERCENT="${MIN_FREE_PERCENT:-8}"

log() { echo "[$LOG_TAG] $*"; }

disk_used_percent() {
  df -P "$APP_DIR" | awk 'NR==2 { gsub(/%/,"",$5); print $5 }'
}

free_disk_or_die() {
  local used
  used="$(disk_used_percent)"
  if [[ -n "$used" ]] && (( used >= 100 - MIN_FREE_PERCENT )); then
    log "disk almost full (${used}% used under $APP_DIR); prune before deploy"
    # Drop failed release clones and unused docker data. Running image stays.
    rm -rf "$APP_DIR"/releases/*/
    docker container prune -f >/dev/null 2>&1 || true
    docker image prune -af >/dev/null 2>&1 || true
    docker builder prune -af >/dev/null 2>&1 || true
    used="$(disk_used_percent)"
    if [[ -n "$used" ]] && (( used >= 100 - MIN_FREE_PERCENT )); then
      log "still low on disk (${used}% used); refuse deploy to avoid no-space loops"
      df -h "$APP_DIR" || true
      docker system df || true
      exit 1
    fi
  fi
}

exec 9>"$LOCK_FILE"
if ! flock -n 9; then
  log "another deploy is running; exit"
  exit 0
fi

mkdir -p "$APP_DIR/releases" "$APP_DIR/bin"
cd "$APP_DIR"

FULL_SHA="$(git ls-remote "$REPO_URL" "refs/heads/$BRANCH" | awk '{print $1}')"
if [[ -z "$FULL_SHA" || ! "$FULL_SHA" =~ ^[0-9a-f]{40}$ ]]; then
  log "could not resolve $BRANCH from $REPO_URL"
  exit 1
fi
SHORT_SHA="${FULL_SHA:0:7}"

if [[ -f "$STATE_FILE" ]] && [[ "$(cat "$STATE_FILE")" == "$FULL_SHA" ]]; then
  log "already on $SHORT_SHA"
  exit 0
fi

CURRENT_TAG="$(grep -E '^LYSTORIA_IMAGE_TAG=' .env 2>/dev/null | cut -d= -f2 || true)"
if [[ "$CURRENT_TAG" == "$SHORT_SHA" ]] && [[ -f "$STATE_FILE" ]] && [[ "$(cat "$STATE_FILE")" == "$FULL_SHA" ]]; then
  log "compose already on $SHORT_SHA"
  exit 0
fi

log "deploying $SHORT_SHA ($FULL_SHA)"
free_disk_or_die

WEB_GHCR="ghcr.io/${OWNER}/lystoria-web:sha-${FULL_SHA}"
LOCAL_TAG="lystoria-web:${SHORT_SHA}"
RELEASE_DIR="${APP_DIR}/releases/${SHORT_SHA}"
COMPOSE_FILE="${APP_DIR}/docker-compose.yml"
PULL_LOG="$(mktemp)"

if docker pull "$WEB_GHCR" >"$PULL_LOG" 2>&1; then
  cat "$PULL_LOG"
  rm -f "$PULL_LOG"
  docker tag "$WEB_GHCR" "$LOCAL_TAG"
  log "pulled $WEB_GHCR -> $LOCAL_TAG"
else
  cat "$PULL_LOG"
  if grep -qiE 'no space left on device|ENOSPC' "$PULL_LOG"; then
    rm -f "$PULL_LOG"
    log "GHCR pull failed due to disk space; refusing local build (needs more space)"
    free_disk_or_die
    exit 1
  fi
  rm -f "$PULL_LOG"
  log "GHCR miss; building locally from $BRANCH@$SHORT_SHA"
  free_disk_or_die
  rm -rf "$RELEASE_DIR"
  mkdir -p "$RELEASE_DIR"
  git clone --depth 1 --branch "$BRANCH" "$REPO_URL" "$RELEASE_DIR/src"
  CLONE_SHA="$(git -C "$RELEASE_DIR/src" rev-parse HEAD)"
  if [[ "$CLONE_SHA" != "$FULL_SHA" ]]; then
    log "warning: clone tip $CLONE_SHA != remote $FULL_SHA (race); continuing with clone tip"
    FULL_SHA="$CLONE_SHA"
    SHORT_SHA="${FULL_SHA:0:7}"
    LOCAL_TAG="lystoria-web:${SHORT_SHA}"
  fi
  if [[ ! -f "$RELEASE_DIR/src/Dockerfile" ]]; then
    log "no Dockerfile on $BRANCH@$SHORT_SHA yet; skip deploy"
    rm -rf "$RELEASE_DIR"
    exit 0
  fi
  docker build --target web -t "$LOCAL_TAG" "$RELEASE_DIR/src"
fi

cat >"$COMPOSE_FILE" <<YAML
name: lystoria
services:
  web:
    image: lystoria-web:\${LYSTORIA_IMAGE_TAG:?Set exact local release tag}
    env_file: .env
    environment:
      LYSTORIA_STANDALONE: "1"
      NODE_ENV: production
      LYSTORIA_GIT_SHA: "${FULL_SHA}"
    restart: unless-stopped
    mem_limit: 450m
    networks:
      shared:
        aliases: [lystoria-web]
networks:
  shared:
    external: true
    name: food-tracker-bot_default
YAML

if grep -q '^LYSTORIA_IMAGE_TAG=' .env; then
  sed -i "s/^LYSTORIA_IMAGE_TAG=.*/LYSTORIA_IMAGE_TAG=${SHORT_SHA}/" .env
else
  echo "LYSTORIA_IMAGE_TAG=${SHORT_SHA}" >> .env
fi

docker compose -f "$COMPOSE_FILE" up -d --force-recreate web

for attempt in $(seq 1 40); do
  health="$(docker inspect -f '{{.State.Health.Status}}' lystoria-web-1 2>/dev/null || true)"
  if [[ "$health" == "healthy" ]]; then
    break
  fi
  if [[ "$attempt" -eq 40 ]]; then
    log "container did not become healthy"
    docker inspect -f '{{json .State.Health}}' lystoria-web-1 || true
    docker logs --tail 80 lystoria-web-1 || true
    exit 1
  fi
  sleep 3
done

echo "$FULL_SHA" >"$STATE_FILE"
log "deployed $SHORT_SHA successfully"

# Keep a few local release dirs / dangling images tidy
ls -1dt "$APP_DIR"/releases/*/ 2>/dev/null | tail -n +3 | xargs -r rm -rf
docker image prune -af >/dev/null 2>&1 || true
