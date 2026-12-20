# Recovery runbook

1. Stop whatever is writing to the damaged data. Do not delete anything yet.
2. `export RESTIC_REPOSITORY=<repo> RESTIC_PASSWORD_FILE=<file>`
3. `restic snapshots`, then pick the last snapshot taken **before** the incident.
4. `restic restore <id> --target <empty recovery folder>` (never over the original).
5. Verify with checksums or content checks.
6. `restic check` (add `--read-data` to verify every pack).
7. Copy verified files back, restart the application, record the times.

## Reproducing the recorded recovery

The lab deliberately rolls back to snapshot 1 (tag `good`), the baseline with a saved
checksum manifest. Snapshot 2 is newer and includes one additional order, but has
no separate manifest. That order is therefore absent from this recovery. Snapshot 3
contains the simulated damage. For real recovery, select the newest verified copy
that meets the recovery objective.

The sample log shows the baseline at 21:37:58 and the damaged snapshot at
21:38:01. The script measures snapshot age at the incident in whole seconds.
It stops on an invalid timestamp. The restore timer includes snapshot lookup and
checksum verification and excludes service restart.
