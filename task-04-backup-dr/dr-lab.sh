#!/usr/bin/env bash
# Encrypted, versioned backup and verified restore with restic. Works only on generated sample data.
set -euo pipefail
RESTIC=${RESTIC:-restic}
LAB=${LAB:-$(mktemp -d /tmp/dr-lab.XXXXXX)}
mkdir -p "$LAB"/{data/config,data/app,recovery}

# The password lives outside the source tree and is never printed.
export RESTIC_PASSWORD_FILE=${RESTIC_PASSWORD_FILE:-$HOME/.dr-lab-password}
[ -f "$RESTIC_PASSWORD_FILE" ] || (umask 077; head -c 32 /dev/urandom | base64 > "$RESTIC_PASSWORD_FILE")
export RESTIC_REPOSITORY="$LAB/repo"
r() { "$RESTIC" "$@"; }

echo "== sample data"
printf 'port=8080\nlog_level=info\n' > "$LAB/data/config/app.conf"
seq 1 5000 | sed 's/^/order,/' > "$LAB/data/app/orders.csv"
r init
cd "$LAB/data"

echo "== snapshot 1"; r backup . --tag good
(find . -type f -print0 | sort -z | xargs -0 sha256sum) > "$LAB/manifest.sha256"
sleep 2
echo "== snapshot 2 (new data)"; echo 'order,5001' >> app/orders.csv; r backup .
echo "== incident: file deleted and config corrupted"
rm app/orders.csv; echo 'port=oops' > config/app.conf
incident=$(date +%s)
echo "== snapshot 3 (damaged state)"; r backup .
r snapshots

echo "== restore the last good version of every file"
start=$(date +%s.%N)
good=$(r snapshots --tag good --json | python3 -c 'import json,sys;print(json.load(sys.stdin)[-1]["short_id"])')
r restore "$good" --target "$LAB/recovery"
(cd "$LAB/recovery" && sha256sum -c "$LAB/manifest.sha256")
end=$(date +%s.%N)

echo "== integrity and retention"
r check --read-data
r forget --keep-last 3 --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune
r check

good_time=$(r snapshots --tag good --json | python3 -c 'import json,sys,datetime as d;t=json.load(sys.stdin)[-1]["time"];print(int(d.datetime.fromisoformat(t[:19]+t[-6:].replace("Z","+00:00")).timestamp()))' 2>/dev/null || echo "$incident")
echo "== measured"
echo "restore + checksum time (RTO part): $(python3 -c "print(round($end-$start,2))") s"
echo "age of restored snapshot at incident (RPO): $((incident-good_time)) s"
echo "lab folder: $LAB (contains only sample data)"
