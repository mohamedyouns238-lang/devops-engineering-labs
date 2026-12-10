#!/usr/bin/env bash
# CREATES BILLABLE AWS RESOURCES. Run teardown.sh as soon as you have your evidence.
source "$(dirname "$0")/common.sh"
tf_init
tf apply -input=false -auto-approve
aws eks update-kubeconfig --name "$(tf output -raw cluster_name)"

helm upgrade --install ingress-nginx ingress-nginx --repo https://kubernetes.github.io/ingress-nginx \
  -n ingress-nginx --create-namespace --wait \
  --set-string 'controller.service.annotations.service\.beta\.kubernetes\.io/aws-load-balancer-type=nlb'
helm upgrade --install monitoring kube-prometheus-stack --repo https://prometheus-community.github.io/helm-charts \
  -n monitoring --create-namespace --wait --timeout 10m

bash "$ROOT/industry-02-kubernetes/scripts/secrets.sh"
kubectl apply -f "$ROOT/industry-02-kubernetes/k8s/"
# The load balancer name is not shop.local, so serve every host.
kubectl -n shop patch ingress web --type=json -p='[{"op":"remove","path":"/spec/rules/0/host"},{"op":"remove","path":"/spec/tls/0/hosts"}]'
for d in db api web; do kubectl -n shop rollout status deploy/$d --timeout=5m; done

host=$(kubectl -n ingress-nginx get svc ingress-nginx-controller -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
echo "Live URL (self-signed certificate): https://$host/api/" | tee "$CAP/evidence/live-url.txt"
echo "Grafana: kubectl -n monitoring port-forward svc/monitoring-grafana 3000:80"
echo "Password: kubectl -n monitoring get secret monitoring-grafana -o jsonpath='{.data.admin-password}' | base64 -d"
