# Shared settings. Required: TF_STATE_BUCKET and ADMIN_CIDR (CIDR allowed to reach the cluster API).
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
CAP="$ROOT/industry-03-eks-capstone"
export AWS_REGION=us-east-1
export TF_VAR_admin_cidrs="[\"${ADMIN_CIDR:?set ADMIN_CIDR, e.g. your-ip/32}\"]"
tf() { terraform -chdir="$CAP/terraform" "$@"; }
tf_init() {
  tf init -input=false \
    -backend-config="bucket=${TF_STATE_BUCKET:?set TF_STATE_BUCKET}" \
    -backend-config="key=capstone/terraform.tfstate" \
    -backend-config="region=$AWS_REGION" \
    -backend-config="encrypt=true" -backend-config="use_lockfile=true"
}
