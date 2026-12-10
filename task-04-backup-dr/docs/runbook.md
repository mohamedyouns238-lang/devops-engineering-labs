# Recovery runbook

1. Stop whatever is writing to the damaged data. Do not delete anything yet.
2. `export RESTIC_REPOSITORY=<repo> RESTIC_PASSWORD_FILE=<file>`
3. `restic snapshots`, then pick the last snapshot taken **before** the incident.
4. `restic restore <id> --target <empty recovery folder>` (never over the original).
5. Verify with checksums or content checks.
6. `restic check` (add `--read-data` to verify every pack).
7. Copy verified files back, restart the application, record the times.
