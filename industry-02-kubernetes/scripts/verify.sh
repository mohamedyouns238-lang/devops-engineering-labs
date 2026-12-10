#!/usr/bin/env bash
# Proves the database accepts the api pods only.
set -euo pipefail
probe='const s=require("net").connect({host:"db",port:5432,timeout:3000});s.on("connect",()=>process.exit(0));s.on("timeout",()=>process.exit(1));s.on("error",()=>process.exit(1))'
kubectl -n shop exec deploy/api -- node -e "$probe"
echo "PASS: api -> db allowed"
if kubectl -n shop exec deploy/web -- nc -z -w 3 db 5432; then echo "FAIL: web reached db"; exit 1; fi
echo "PASS: web -> db blocked"
kubectl -n shop run intruder --image=busybox:1.36 --restart=Never --rm -i --quiet -- \
  sh -c 'nc -z -w 3 db 5432 && echo "FAIL: other pod reached db" && exit 1; echo "PASS: other pod -> db blocked"'
