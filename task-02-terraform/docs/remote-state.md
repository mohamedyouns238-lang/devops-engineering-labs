# Production remote state and locking (documented only, not created here)

```hcl
terraform {
  backend "s3" {
    bucket       = "COMPANY-tfstate"
    key          = "intern-lab/prod/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true # S3-native locking, Terraform 1.10+
  }
}
```

The bucket should have versioning, encryption and public access blocked, with IAM access limited to the pipeline role. Older Terraform versions lock with a DynamoDB table (`dynamodb_table`).
