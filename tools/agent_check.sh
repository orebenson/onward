#!/bin/bash
# The lead's 5-minute check on a ticket agent, from its pushed branch and its processes only.
# tools/agent_check.sh <ticket>
[ $# -eq 1 ] || { echo "Usage: tools/agent_check.sh <ticket>"; exit 1; }
b=feature/${1,,}
git fetch -q origin main 2>/dev/null
if git fetch -q origin "$b" 2>/dev/null; then
  first=$(git log origin/main..FETCH_HEAD --format=%ct | tail -n 1)
  [ -z "$first" ] || echo "Running about $(( ($(date +%s) - first) / 60 )) min (since its first commit)."
  git log -1 FETCH_HEAD --format='Last commit %cr: %s%n%b' | grep -v -e '^Co-Authored' -e '^Claude-Session' -e '^$'
else
  echo "No branch $b on origin: not started, or merged."
fi
gh api "repos/{owner}/{repo}/pulls?state=all&head={owner}:$b" --jq '.[] | "PR #\(.number) \(if .merged_at then "merged" else .state end)"'
echo "Running tests:"
ps -eo etime,args | grep -E '[b]ot\.mjs|[t]est_all\.mjs|[d]raft\.py' | grep -v shell-snapshots | cut -c1-150
