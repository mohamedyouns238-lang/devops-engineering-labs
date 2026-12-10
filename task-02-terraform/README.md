# Task 2: Infrastructure as Code with Terraform

Reusable `network` and `database` modules: a VPC over two AZs, public and private subnets, routing, security groups and a private encrypted PostgreSQL RDS. Configuration and testing only: **do not run `terraform apply`** for this task.

```bash
terraform fmt -check -recursive
terraform init -backend=false
terraform validate
terraform test        # every run uses command = plan with a mocked provider
```

No AWS credentials are needed. Output of a passing run: [test-output.txt](test-output.txt). It is produced by the `Task 2` GitHub Actions workflow (see the Actions tab and its `terraform-test-output` artifact).

- Diagram: [docs/architecture.md](docs/architecture.md)
- Remote state: [docs/remote-state.md](docs/remote-state.md)

**Mocked tests do not prove that a live AWS deployment will succeed.** They check the configuration, not IAM permissions, quotas, engine availability or API behaviour.
