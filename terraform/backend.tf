terraform {
  backend "azurerm" {
    resource_group_name  = "studentapp-tfstate-rg"
    storage_account_name = "studentapptfstateak"
    container_name       = "tfstate"
    key                  = "terraform.tfstate"
  }
}