# Task 4: Encrypted backup and verified disaster recovery

restic with a local repository, on generated sample data only.

```bash
bash dr-lab.sh     # needs restic, bash, sha256sum, python3 (Linux or WSL)
```

The script makes three snapshots, deletes and corrupts files, restores the last good snapshot to a separate empty folder, verifies SHA-256 checksums, runs `restic check` and applies retention. Output of one run: [evidence/run-output.txt](evidence/run-output.txt). Procedure: [docs/runbook.md](docs/runbook.md).

The password is generated into a file outside the repository (`~/.dr-lab-password`, or `RESTIC_PASSWORD_FILE`). Losing it means losing the backups.

## Retention policy
`--keep-last 3 --keep-daily 7 --keep-weekly 4 --keep-monthly 6`

## RPO and RTO
| | Target | Measured in this lab |
|---|---|---|
| RPO | 24 h (one backup a day) | 3 s |
| RTO | 15 min | 1.34 s for restore and checksum only |

The measured values are **not** realistic production numbers: backups ran seconds before the incident on about 53 KiB. Meeting a 24 h RPO needs a scheduled daily backup, which this lab does not set up. A real RTO also includes noticing the incident, getting a machine, installing restic, retrieving the password, copying data back and restarting the application.

## Clean-directory restore (bonus)
The restore goes into a new empty `recovery/` folder. Extra steps that would add to recovery time on a clean machine: install restic, make the repository reachable, get the password from safe storage, restore file ownership and permissions, restart services.

## Why a same-machine repository is not enough
If the drive or machine is lost, stolen or encrypted by ransomware, the data and its backup go together. Keep another copy elsewhere (second machine, offsite or object storage), preferably one the source machine cannot delete.
