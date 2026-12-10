#!/usr/bin/env bash
# Adds an S3 backend at pipeline time, so Task 2 itself stays free of remote state.
set -euo pipefail
bucket="${1:?set the TF_STATE_BUCKET repository variable}"
cat > "${TF_DIR:?}/backend_override.tf" <<HCL
terraform {
  required_version = ">= 1.10"
  backend "s3" {
    bucket       = "${bucket}"
    key          = "intern-lab/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}
HCL
terraform -chdir="$TF_DIR" init -input=false
