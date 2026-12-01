#!/usr/bin/env bash
set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"

REPO_DIR="/Users/oviedo/Documents/GitHub/my-portfolio"
BUN="/opt/homebrew/bin/bun"
GIT="/usr/bin/git"
DATA_FILE="src/data/tokenmaxxing.json"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S %Z')] $*"
}

cd "$REPO_DIR"

CURRENT_BRANCH="$("$GIT" rev-parse --abbrev-ref HEAD)"
if [[ "$CURRENT_BRANCH" != "main" ]]; then
  log "Skipping daily sync: current branch is '$CURRENT_BRANCH' (expected 'main')."
  exit 0
fi

log "Checking that local main matches origin/main before refreshing..."
"$GIT" fetch origin main --quiet
LOCAL_HEAD="$("$GIT" rev-parse HEAD)"
REMOTE_HEAD="$("$GIT" rev-parse origin/main)"
if [[ "$LOCAL_HEAD" != "$REMOTE_HEAD" ]]; then
  log "Skipping daily sync: local main ($LOCAL_HEAD) differs from origin/main ($REMOTE_HEAD)."
  exit 0
fi

log "Running tokenmaxxing snapshot generator..."
"$BUN" scripts/tokenmaxxing/index.ts

if "$GIT" diff --quiet -- "$DATA_FILE" && "$GIT" diff --cached --quiet -- "$DATA_FILE"; then
  log "No changes in $DATA_FILE."
  exit 0
fi

log "Changes detected in $DATA_FILE. Committing snapshot..."
"$GIT" add -- "$DATA_FILE"
"$GIT" commit -m "chore(tokenmaxxing): update daily usage snapshot"

log "Checking that origin/main did not move during generation..."
"$GIT" fetch origin main --quiet
REMOTE_AFTER="$("$GIT" rev-parse origin/main)"
if [[ "$REMOTE_AFTER" != "$REMOTE_HEAD" ]]; then
  log "origin/main moved during generation ($REMOTE_HEAD -> $REMOTE_AFTER). Leaving local snapshot commit unpushed."
  exit 1
fi

log "Pushing snapshot commit to origin/main..."
"$GIT" push origin main
log "Daily sync completed and pushed to origin/main."
