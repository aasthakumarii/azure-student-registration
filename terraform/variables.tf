variable "resource_group_name" {
  type    = string
  default = "studentapp-rg"
}

variable "location" {
  type    = string
  default = "East Asia"
}

variable "vnet_name" {
  type    = string
  default = "studentapp-vnet"
}

variable "acr_name" {
  type    = string
  default = "studentappacr"
}

variable "postgres_server_name" {
  type    = string
}

variable "postgres_db_name" {
  type    = string
}

variable "admin_username" {
  type    = string
}

variable "admin_password" {
  type      = string
  sensitive = true
}

variable "log_workspace_name" {
  default = "studentapp-law"
}

variable "aks_name" {
  default = "studentapp-aks"
}