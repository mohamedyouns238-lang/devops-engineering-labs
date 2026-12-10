# Industry Task 1: IaC security scanning and CI/CD

Pipeline: [`.github/workflows/industry-01-secure-pipeline.yml`](../.github/workflows/industry-01-secure-pipeline.yml). It deploys the Terraform from Task 2.

```
PR / push -> gitleaks ─┐
             checkov  ─┼─> plan (OIDC) -> approval -> apply (main only)
             validate ─┘
```

## Block merges (do this once on GitHub)
Settings -> Rules -> Rulesets (or Branches): protect `main`, require a pull request, and require the checks `gitleaks`, `checkov` and `validate`. A failing check alone does not block a merge without this.

## Show that a leaked key is caught
```bash
bash demo-secret-block.sh      # needs gitleaks installed
```
Output from a local run: [demo-output.txt](demo-output.txt). The fake key is generated at run time and never committed.

## Enable plan and apply (creates billable AWS resources)
1. Create a versioned, private S3 bucket for state.
2. `cd oidc && terraform init && terraform apply -var 'repository=OWNER/REPO' -var 'policy_arns=["..."]'`
3. Repository variables: `AWS_ROLE_ARN`, `TF_STATE_BUCKET`, and `ENABLE_APPLY=true` only when you intend to deploy.
4. Create the `production` environment with a required reviewer.
5. After testing, run `terraform destroy` against the same state.

No static AWS keys are stored in GitHub (OIDC bonus).

## Status
`plan` and `apply` have **not** been run: they need an AWS account. Without the variables they are skipped.
