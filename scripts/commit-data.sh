#!/usr/bin/env bash
# Commits freshly written data files from a workflow, safely alongside the other workflow.
#   scripts/commit-data.sh "<commit message>" data/file.json [more data files]
# The README and board image are drawn from *all* data files, so instead of rebasing them (which can conflict),
# each attempt starts from the latest branch, puts this job's data files on top and redraws them.
set -euo pipefail
message="$1"; shift
branch="${GITHUB_REF_NAME:?}"
keep="$(mktemp -d)"
for f in "$@"; do mkdir -p "$keep/$(dirname "$f")"; cp "$f" "$keep/$f"; done

git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

for attempt in 1 2 3 4 5; do
  git fetch --quiet origin "$branch"
  git reset --quiet --hard "origin/$branch"
  for f in "$@"; do cp "$keep/$f" "$f"; done
  node scripts/render.mjs
  git add "$@" docs/board.svg README.md
  if git diff --cached --quiet; then
    echo "No changes."
    exit 0
  fi
  git commit --quiet -m "$message"
  if git push --quiet origin "HEAD:$branch"; then
    echo "Pushed on attempt $attempt."
    exit 0
  fi
  sleep $((attempt * 5))
done
echo "Could not push after 5 attempts." >&2
exit 1
