# Run once from your own machine to let GitHub Actions get short-lived AWS credentials.
terraform {
  required_version = ">= 1.7"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}

variable "repository" {
  description = "GitHub owner/repo"
  type        = string
}

variable "policy_arns" {
  description = "Permissions for the pipeline role. Keep as narrow as you can."
  type        = list(string)
}

resource "aws_iam_openid_connect_provider" "github" {
  url             = "https://token.actions.githubusercontent.com"
  client_id_list  = ["sts.amazonaws.com"]
  thumbprint_list = ["6938fd4d98bab03faadb97b34396831e3780aea1"]
}

resource "aws_iam_role" "pipeline" {
  name = "github-terraform-pipeline"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRoleWithWebIdentity"
      Principal = { Federated = aws_iam_openid_connect_provider.github.arn }
      Condition = {
        StringEquals = { "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com" }
        StringLike = {
          "token.actions.githubusercontent.com:sub" = [
            "repo:${var.repository}:ref:refs/heads/main",
            "repo:${var.repository}:pull_request",
            "repo:${var.repository}:environment:production",
          ]
        }
      }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "pipeline" {
  count      = length(var.policy_arns)
  role       = aws_iam_role.pipeline.name
  policy_arn = var.policy_arns[count.index]
}

output "role_arn" {
  value = aws_iam_role.pipeline.arn
}
