variable "region" {
  type    = string
  default = "us-east-1"
}

variable "name" {
  type    = string
  default = "intern-lab"
  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{2,20}$", var.name))
    error_message = "name must be 3-21 lowercase letters, digits or hyphens, starting with a letter."
  }
}

variable "environment" {
  type    = string
  default = "dev"
  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be dev, staging or prod."
  }
}

variable "vpc_cidr" {
  type    = string
  default = "10.20.0.0/16"
  validation {
    condition     = can(cidrsubnet(var.vpc_cidr, 8, 11))
    error_message = "vpc_cidr must be a valid CIDR of /24 or larger."
  }
}

variable "azs" {
  type    = list(string)
  default = ["us-east-1a", "us-east-1b"]
  validation {
    condition     = length(var.azs) == 2 && length(distinct(var.azs)) == 2
    error_message = "Provide exactly two different Availability Zones."
  }
}

variable "app_ingress_cidrs" {
  description = "Networks allowed to reach the application tier on 443."
  type        = list(string)
  default     = ["10.0.0.0/8"]
}
