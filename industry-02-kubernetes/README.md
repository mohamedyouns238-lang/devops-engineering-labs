# Industry Task 2: Kubernetes orchestration and zero-trust networking

Three tiers: `web` (nginx) -> `api` (Node.js) -> `db` (PostgreSQL), exposed through an Ingress with TLS.

- CPU and memory requests and limits on every application pod
- Default-deny NetworkPolicy; the database accepts only the `api` pods
- Liveness and readiness probes (bonus), rolling updates with no unavailable pods
- Password and certificate generated in the cluster, never committed

The `api` pod's database check is a TCP connection test, not SQL queries.

## Run on Minikube
```bash
minikube start --cni=calico          # the CNI must enforce NetworkPolicy
minikube addons enable ingress
bash scripts/secrets.sh
kubectl apply -f k8s/
kubectl -n shop rollout status deploy/api
bash scripts/verify.sh
```
For HTTPS: `kubectl -n ingress-nginx port-forward svc/ingress-nginx-controller 8443:443`, then
`curl -k --resolve shop.local:8443:127.0.0.1 https://shop.local:8443/api/`

## Evidence
[evidence.txt](evidence.txt), from [this run](https://github.com/mohamedyouns238-lang/devops-engineering-labs/actions/runs/48631478341).

The `Industry 2` GitHub Actions workflow deploys to a throwaway kind cluster, runs `verify.sh` and calls the ingress. Download the `kubernetes-evidence` artifact from a successful run.
