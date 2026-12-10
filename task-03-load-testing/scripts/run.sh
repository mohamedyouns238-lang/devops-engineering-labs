#!/usr/bin/env bash
# Runs the same scenarios before and after the change.
set -uo pipefail
cd "$(dirname "$0")/.."
K6=${K6:-k6}
mkdir -p results
for variant in before after; do
  flag=0; [ "$variant" = after ] && flag=1
  for profile in smoke ramp burst; do
    OPTIMIZED=$flag node server.js > /dev/null & pid=$!
    sleep 1
    bash scripts/monitor.sh "$pid" "results/$variant-$profile-host.csv" & mon=$!
    "$K6" run --quiet --no-usage-report -e PROFILE=$profile --summary-export "results/$variant-$profile.json" load-test.js > "results/$variant-$profile.txt" 2>&1
    echo "$variant $profile exit=$? (99 = threshold failed)"
    kill $pid $mon; wait $pid $mon 2>/dev/null
  done
done
