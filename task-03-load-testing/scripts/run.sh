#!/usr/bin/env bash
# Test only the service started by this run. Preserve the submitted evidence.
set -euo pipefail
cd "$(dirname "$0")/.."
K6=${K6:-k6}
command -v "$K6" >/dev/null || { echo "k6 is required" >&2; exit 1; }
out=$(mktemp -d /tmp/report-k6.XXXXXX)
echo "Results: $out"
cleanup() {
  for child in "${mon:-}" "${pid:-}"; do
    if [[ -n "$child" ]]; then
      kill "$child" 2>/dev/null || true
      wait "$child" 2>/dev/null || true
    fi
  done
  mon='' pid=''
}
trap cleanup EXIT
trap 'exit 130' INT TERM
for variant in before after; do
  flag=0
  if [[ $variant == after ]]; then flag=1; fi
  for profile in smoke ramp burst; do
    base="$out/$variant-$profile"
    OPTIMIZED=$flag node server.js > "$base.server.log" 2>&1 & pid=$!
    for _ in {1..50}; do
      if grep -q "^listening on :3000 optimized=" "$base.server.log"; then break; fi
      if ! kill -0 "$pid" 2>/dev/null; then break; fi
      sleep 0.1
    done
    if ! grep -q "^listening on :3000 optimized=" "$base.server.log" || ! kill -0 "$pid" 2>/dev/null; then
      cat "$base.server.log" >&2
      echo "Lab server did not start. No traffic sent for $variant $profile." >&2
      exit 1
    fi
    bash scripts/monitor.sh "$pid" "$base-host.csv" & mon=$!
    rc=0
    "$K6" run --quiet --no-usage-report -e PROFILE="$profile" --summary-export "$base.json" load-test.js > "$base.txt" 2>&1 || rc=$?
    echo "$variant $profile exit=$rc (99 = threshold failed)"
    kill -0 "$pid" || exit 1
    cleanup
    if (( rc != 0 )) && [[ "$variant-$profile:$rc" != before-burst:99 ]]; then
      cat "$base.txt" >&2
      exit "$rc"
    fi
  done
done
