#!/usr/bin/env bash
# Creates the database password and a self-signed TLS certificate directly in the cluster.
set -euo pipefail
dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
kubectl apply -f "$(dirname "$0")/../k8s/00-namespace.yaml"
kubectl -n shop get secret db-credentials >/dev/null 2>&1 || kubectl -n shop create secret generic db-credentials \
  --from-literal=POSTGRES_PASSWORD="$(openssl rand -hex 24)" --from-literal=POSTGRES_DB=shop
openssl req -x509 -nodes -newkey rsa:2048 -days 30 -keyout "$dir/tls.key" -out "$dir/tls.crt" \
  -subj "/CN=shop.local" -addext "subjectAltName=DNS:shop.local" 2>/dev/null
kubectl -n shop create secret tls shop-tls --key "$dir/tls.key" --cert "$dir/tls.crt" --dry-run=client -o yaml | kubectl apply -f -
