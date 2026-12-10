module "network" {
  source            = "./modules/network"
  name              = "${var.name}-${var.environment}"
  vpc_cidr          = var.vpc_cidr
  azs               = var.azs
  app_ingress_cidrs = var.app_ingress_cidrs
}

module "database" {
  source                = "./modules/database"
  name                  = "${var.name}-${var.environment}"
  vpc_id                = module.network.vpc_id
  private_subnet_ids    = module.network.private_subnet_ids
  app_security_group_id = module.network.app_security_group_id
}
