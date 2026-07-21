output "resource_group" {
  value = module.network.resource_group_name
}

output "vnet_id" {
  value = module.network.vnet_id
}

output "aks_subnet_id" {
  value = module.network.aks_subnet_id
}

output "appgw_subnet_id" {
  value = module.network.appgw_subnet_id
}

output "postgres_subnet_id" {
  value = module.network.postgres_subnet_id
}

output "acr_login_server" {
  value = module.acr.acr_login_server
}

output "postgres_fqdn" {
  value = module.postgres.postgres_fqdn
}

output "log_analytics_workspace_id" {
  value = module.log_analytics.workspace_id
}

output "aks_name" {
  value = module.aks.aks_name
}
