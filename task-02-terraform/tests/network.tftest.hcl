mock_provider "aws" {
  mock_resource "aws_iam_role" {
    defaults = {
      arn = "arn:aws:iam::123456789012:role/mock"
    }
  }
  mock_resource "aws_cloudwatch_log_group" {
    defaults = {
      arn = "arn:aws:logs:us-east-1:123456789012:log-group:mock"
    }
  }
}

variables {
  name              = "test"
  vpc_cidr          = "10.20.0.0/16"
  azs               = ["us-east-1a", "us-east-1b"]
  app_ingress_cidrs = ["10.0.0.0/8"]
}

run "two_az_layout" {
  command = plan
  module {
    source = "./modules/network"
  }

  assert {
    condition     = length(aws_subnet.public) == 2 && length(aws_subnet.private) == 2
    error_message = "Expected two public and two private subnets."
  }
  assert {
    condition     = aws_subnet.private[0].availability_zone != aws_subnet.private[1].availability_zone
    error_message = "Private subnets must be in different AZs."
  }
  assert {
    condition     = alltrue([for r in aws_vpc_security_group_ingress_rule.app_https : r.from_port == 443 && r.to_port == 443 && r.cidr_ipv4 != "0.0.0.0/0"])
    error_message = "Application ingress must be restricted to 443 from approved networks."
  }
}

run "rejects_open_ingress" {
  command = plan
  module {
    source = "./modules/network"
  }
  variables {
    app_ingress_cidrs = ["0.0.0.0/0"]
  }
  expect_failures = [var.app_ingress_cidrs]
}
