# Industry Task 3: EKS capstone with verified teardown (optional)

> **Not deployed yet.** This needs an AWS account and costs real money (EKS control plane, EC2 nodes, load balancer). The code has been written but not run against AWS, and there are no results to show.

Combines the Task 2 network module, an EKS cluster, the Industry 2 manifests, and a GitHub Actions deploy pipeline with OIDC.

## Before you start
1. Set an AWS budget alert.
2. Create a state bucket and the OIDC role (see Industry Task 1). The role needs permissions for EC2, EKS, IAM, CloudWatch Logs, ELB and the state bucket.
3. Set repository variables `AWS_ROLE_ARN` and `TF_STATE_BUCKET`, and a `production` environment.

## Run
Actions -> `Industry 3` -> `deploy`, or locally (needs aws, terraform, kubectl, helm):
```bash
export TF_STATE_BUCKET=... ADMIN_CIDR=$(curl -s https://checkip.amazonaws.com)/32
bash scripts/deploy.sh
bash scripts/teardown.sh     # always run this
```

## Submission checklist
- [ ] Live URL that responds (`evidence/live-url.txt`)
- [ ] Grafana screenshot with cluster metrics (to reach the cluster from your machine, deploy locally)
- [ ] Timestamped destroy log (`evidence/destroy-*.log`)
- [ ] Check in the AWS console that no resources remain

The AIOps crash-diagnosis bonus is not implemented.
