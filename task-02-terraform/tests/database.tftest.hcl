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
  name                  = "test"
  vpc_id                = "vpc-mock"
  private_subnet_ids    = ["subnet-a", "subnet-b"]
  app_security_group_id = "sg-app"
}

run "database_is_private_and_encrypted" {
  command = plan
  module {
    source = "./modules/database"
  }

  assert {
    condition     = aws_db_instance.this.publicly_accessible == false
    error_message = "Database must not be public."
  }
  assert {
    condition     = aws_db_instance.this.storage_encrypted == true
    error_message = "Database storage must be encrypted."
  }
  assert {
    condition     = aws_db_instance.this.manage_master_user_password == true
    error_message = "Password must be managed by RDS, not written in code."
  }
}

run "only_app_tier_reaches_database" {
  command = plan
  module {
    source = "./modules/database"
  }

  assert {
    condition     = aws_vpc_security_group_ingress_rule.db_from_app.referenced_security_group_id == "sg-app"
    error_message = "Source must be the application security group."
  }
  assert {
    condition     = aws_vpc_security_group_ingress_rule.db_from_app.cidr_ipv4 == null
    error_message = "No CIDR-based access to the database."
  }
  assert {
    condition     = aws_vpc_security_group_ingress_rule.db_from_app.from_port == 5432 && aws_vpc_security_group_ingress_rule.db_from_app.to_port == 5432
    error_message = "Only PostgreSQL may be open."
  }
}
