#!/usr/bin/env bash
# Proves gitleaks catches an AWS key, using a random fake key in a throwaway folder.
set -euo pipefail
dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
fake="AKIA$(python3 -c 'import secrets;print("".join(secrets.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ234567") for _ in range(16)))')"
printf 'aws_access_key_id = "%s"\n' "$fake" > "$dir/leak.tf"
if "${GITLEAKS:-gitleaks}" dir "$dir" --redact --no-banner --verbose; then
  echo "NOT DETECTED"; exit 1
else
  echo "Blocked as expected (gitleaks exit code is non-zero)."
fi
