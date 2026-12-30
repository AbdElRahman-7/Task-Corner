#!/bin/sh
# ---------------------------------------------------------------------------
# Development entrypoint: polling-based rebuild + restart loop.
#
# Why not `nest start --watch`?
#   TypeScript/NestJS watch mode depends on filesystem events and directory
#   watching, which do NOT cross Docker Desktop's Windows bind mounts, so
#   edits made from Windows/VS Code were never detected. Plain mtime polling
#   DOES work across the mount (verified empirically), so this script polls
#   the source tree, runs `nest build` (incremental) and restarts the app.
#
# Watched: src/ utils/ package.json tsconfig.json .env
# Limitation: file DELETIONS alone are not detected; touch another watched
#             file (or restart the container) after deleting one.
# ---------------------------------------------------------------------------
set -u

INTERVAL="${DEV_POLL_INTERVAL:-1}"
WATCH_PATHS="src utils package.json tsconfig.json .env"
STAMP="/tmp/.dev-last-build"
BIN="./node_modules/.bin"

log() { echo "[dev-watch $(date +%H:%M:%S)] $*"; }

APP_PID=""
stop_app() {
  if [ -n "$APP_PID" ]; then
    kill "$APP_PID" 2>/dev/null
    wait "$APP_PID" 2>/dev/null
    APP_PID=""
  fi
}
trap 'stop_app; exit 0' INT TERM

build_and_start() {
  stop_app
  # Stamp BEFORE building: edits made while building are caught next sweep.
  touch "$STAMP"
  if "$BIN/nest" build; then
    log "build OK -> starting app"
    node dist/main.js &
    APP_PID=$!
  else
    log "BUILD FAILED - waiting for next change"
  fi
}

touch "$STAMP"
if "$BIN/nest" build; then
  log "initial build OK -> starting app"
  node dist/main.js &
  APP_PID=$!
else
  log "INITIAL BUILD FAILED - waiting for changes"
fi

while :; do
  sleep "$INTERVAL"
  HIT=""
  for p in $WATCH_PATHS; do
    [ -e "$p" ] || continue
    NEWER=$(find "$p" -type f -newer "$STAMP" 2>/dev/null | head -n 1)
    if [ -n "$NEWER" ]; then
      HIT="$NEWER"
      break
    fi
  done
  if [ -n "$HIT" ]; then
    log "change detected in $HIT"
    build_and_start
  fi
done
