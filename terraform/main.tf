module "network" {
  source = "./modules/network"

  resource_group_name = var.resource_group_name
  location            = var.location
  vnet_name           = var.vnet_name
}

module "acr" {
  source = "./modules/acr"

  acr_name            = var.acr_name
  resource_group_name = module.network.resource_group_name
  location            = module.network.location
}

module "postgres" {

  source = "./modules/postgres"

  resource_group_name = module.network.resource_group_name
  location            = module.network.location

  postgres_subnet_id = module.network.postgres_subnet_id
  vnet_id            = module.network.vnet_id

  server_name    = var.postgres_server_name
  database_name  = var.postgres_db_name

  admin_username = var.admin_username
  admin_password = var.admin_password
}

module "log_analytics" {

  source = "./modules/log_analytics"

  workspace_name     = var.log_workspace_name
  location           = module.network.location
  resource_group_name = module.network.resource_group_name
}

module "aks" {

  source = "./modules/aks"

  aks_name            = var.aks_name
  resource_group_name = module.network.resource_group_name
  location            = module.network.location

  aks_subnet_id = module.network.aks_subnet_id

  acr_id = module.acr.acr_id

  log_analytics_workspace_id = module.log_analytics.workspace_id
}