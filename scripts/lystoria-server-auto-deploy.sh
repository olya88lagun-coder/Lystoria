#!/usr/bin/env bash
# Runs on the Timeweb VPS (installed to /opt/lystoria/bin/auto-deploy.sh).
# Polls GitHub main, prefers GHCR images, falls back to local docker build
# only when GHCR is missing AND the disk has enough free space.
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/lystoria}"
REPO_URL="${REPO_URL:-https://github.com/olya88lagun-coder/Lystoria.git}"
BRANCH="${BRANCH:-main}"
OWNER="${GHCR_OWNER:-olya88lagun-coder}"
STATE_FILE="${APP_DIR}/.deployed-sha"
LOCK_FILE="${APP_DIR}/.auto-deploy.lock"
LOG_TAG="lystoria-auto-deploy"
# Abort when used% is this high (default: need ≥12% free).
MIN_FREE_PERCENT="${MIN_FREE_PERCENT:-12}"
# Abort when free space under APP_DIR is below this many GiB (default 2).
MIN_FREE_GIB="${MIN_FREE_GIB:-2}"

log() { echo "[$LOG_TAG] $*"; }

disk_used_percent() {
  df -P "$APP_DIR" | awk 'NR==2 { gsub(/%/,"",$5); print $5 }'
}

disk_avail_kib() {
  df -Pk "$APP_DIR" | awk 'NR==2 { print $4 }'
}

disk_avail_gib() {
  local kib
  kib="$(disk_avail_kib)"
  if [[ -z "$kib" ]]; then
    echo 0
    return
  fi
  awk -v kib="$kib" 'BEGIN { printf "%.2f", kib / 1024 / 1024 }'
}

reclaim_disk() {
  log "reclaiming disk (releases + unused docker data)"
  # Drop every release clone; running site does not need them.
  rm -rf "$APP_DIR"/releases/*/
  docker container prune -f >/dev/null 2>&1 || true
  # Drop unused images/layers left by failed pulls (running image stays).
  docker image prune -af >/dev/null 2>&1 || true
  docker builder prune -af >/dev/null 2>&1 || true
  docker system prune -af >/dev/null 2>&1 || true
}

disk_ok() {
  local used avail_gib
  used="$(disk_used_percent)"
  avail_gib="$(disk_avail_gib)"
  if [[ -n "$used" ]] && (( used >= 100 - MIN_FREE_PERCENT )); then
    return 1
  fi
  # bc-free compare: avail_gib * 100 < MIN_FREE_GIB * 100
  if awk -v a="$avail_gib" -v m="$MIN_FREE_GIB" 'BEGIN { exit !(a + 0 < m + 0) }'; then
    return 1
  fi
  return 0
}

free_disk_or_die() {
  if disk_ok; then
    return 0
  fi
  log "disk tight (used=$(disk_used_percent)% avail=$(disk_avail_gib)G); prune before deploy"
  reclaim_disk
  if ! disk_ok; then
    log "still low on disk (used=$(disk_used_percent)% avail=$(disk_avail_gib)G); refuse deploy"
    df -h "$APP_DIR" || true
    docker system df || true
    exit 1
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

log "deploying $SHORT_SHA ($FULL_SHA); disk used=$(disk_used_percent)% avail=$(disk_avail_gib)G"
# Always drop stale release trees before pull so retries do not stack clones.
rm -rf "$APP_DIR"/releases/*/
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
    log "GHCR pull failed due to disk space; reclaim and refuse local build"
    reclaim_disk
    df -h "$APP_DIR" || true
    docker system df || true
    exit 1
  fi
  rm -f "$PULL_LOG"
  # Local build needs several GB for npm + layers. Refuse if already tight.
  if ! disk_ok; then
    log "GHCR miss and disk too tight for local build (used=$(disk_used_percent)% avail=$(disk_avail_gib)G); abort"
    exit 1
  fi
  log "GHCR miss; building locally from $BRANCH@$SHORT_SHA"
  reclaim_disk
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
