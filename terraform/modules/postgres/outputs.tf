output "postgres_fqdn" {
  value = azurerm_postgresql_flexible_server.postgres.fqdn
}

output "database_name" {
  value = azurerm_postgresql_flexible_server_database.db.name
}

output "admin_username" {
  value = azurerm_postgresql_flexible_server.postgres.administrator_login
}

output "server_id" {
  value = azurerm_postgresql_flexible_server.postgres.id
}