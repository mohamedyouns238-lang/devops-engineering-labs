# Cloud and DevOps Engineering Internship Tasks

Each task is in its own folder with its own README.

| Task | Folder | Status |
|---|---|---|
| 1. Serverless API and NoSQL | [task-01-serverless-api](task-01-serverless-api) | Unit tests pass; storage tested against moto; SAM template validates. `sam local` and DynamoDB Local not run |
| 2. Terraform | [task-02-terraform](task-02-terraform) | checkov scanned; `terraform test` passed 4/4 in [GitHub Actions](https://github.com/mohamedyouns238-lang/devops-engineering-labs/actions/runs/48631478343) |
| 3. Load testing | [task-03-load-testing](task-03-load-testing) | Run, with before/after results |
| 4. Backup and DR | [task-04-backup-dr](task-04-backup-dr) | Run, with output |
| 5. Distributed tracing | [task-05-distributed-tracing](task-05-distributed-tracing) | Run, with screenshots |
| Industry 1. Secure CI/CD | [industry-01-iac-pipeline](industry-01-iac-pipeline) | gitleaks, checkov and validate [passed](https://github.com/mohamedyouns238-lang/devops-engineering-labs/actions/runs/48631478687); plan/apply skipped (need AWS) |
| Industry 2. Kubernetes | [industry-02-kubernetes](industry-02-kubernetes) | Deployed to a kind cluster and network policies [verified](https://github.com/mohamedyouns238-lang/devops-engineering-labs/actions/runs/48631478341) |
| Industry 3. EKS capstone | [industry-03-eks-capstone](industry-03-eks-capstone) | Code only; needs a paid AWS account |
