#!/usr/bin/env bash
# Destroys everything and keeps a timestamped log as proof.
source "$(dirname "$0")/common.sh"
log="$CAP/evidence/destroy-$(date -u +%Y%m%dT%H%M%SZ).log"
{
  echo "teardown started $(date -u +%FT%TZ)"
  tf_init
  # The load balancer is created by Kubernetes, not Terraform, so remove it first.
  aws eks update-kubeconfig --name capstone
  helm uninstall ingress-nginx -n ingress-nginx --wait || true
  sleep 90
  tf destroy -input=false -auto-approve -no-color
  echo "remaining state entries: $(tf state list | wc -l)"
  echo "load balancers left in region:"; aws elbv2 describe-load-balancers --query 'LoadBalancers[].DNSName' --output text
  echo "teardown finished $(date -u +%FT%TZ)"
} 2>&1 | while IFS= read -r line; do printf '%s %s\n' "$(date -u +%H:%M:%S)" "$line"; done | tee "$log"
