#!/bin/bash
# Waits quietly for a background job, but never longer than 4 minutes at a time.
# tools/wait.sh <pid> <log> [seconds]
# Longer silences let the model's prompt cache expire, and then it pays for its whole context again.
# Exit 0: finished. Exit 2: still running, call it again.
[ $# -ge 2 ] || { echo "Usage: tools/wait.sh <pid> <log> [seconds]"; exit 1; }
end=$((SECONDS + ${3:-240}))
[ "${3:-240}" -le 240 ] || end=$((SECONDS + 240))
while kill -0 "$1" 2>/dev/null; do
  [ $SECONDS -lt $end ] || { echo "Still running. Last line: $(tail -n 1 "$2" 2>/dev/null | cut -c1-200)"; exit 2; }
  sleep 2
done
echo "Finished."
tail -n 15 "$2" | cut -c1-400
