#!/bin/bash
# Opens a ready PR from the pushed current branch and merges it: tools/land.sh "Title" "Body"
set -e
repo=$(git remote get-url origin | sed -E 's#.*[:/]([^/]+/[^/]+)$#\1#; s#\.git$##')
branch=$(git branch --show-current)
git fetch -q origin
[ "$(git rev-parse HEAD)" = "$(git rev-parse "origin/$branch")" ] || { echo "Push $branch first."; exit 1; }
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "Commit or discard local changes first."; git status --short; exit 1; }
git merge-base --is-ancestor origin/main HEAD || { echo "Run tools/merge_main.py first."; exit 1; }
n=$(gh api "repos/$repo/pulls" -f title="$1" -f head="$branch" -f base=main -f body="$2" -q .number)
echo "PR #$n"
sleep 5 # GitHub needs a moment to work out whether it can merge
gh api -X PUT "repos/$repo/pulls/$n/merge" -f merge_method=merge -q .message
git fetch -q origin --prune
