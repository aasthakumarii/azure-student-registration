resource "azurerm_kubernetes_cluster" "aks" {

  name                = var.aks_name
  location            = var.location
  resource_group_name = var.resource_group_name

  dns_prefix = "studentapp"

  kubernetes_version = null

  sku_tier = "Free"

  oidc_issuer_enabled       = true
  workload_identity_enabled = true

  role_based_access_control_enabled = true

  default_node_pool {

    name = "system"

    vm_size = "Standard_B2s_v2"

    vnet_subnet_id = var.aks_subnet_id

    auto_scaling_enabled = true

    min_count = 1
    max_count = 3

    os_disk_size_gb = 30

    type = "VirtualMachineScaleSets"
  }

  identity {
    type = "SystemAssigned"
  }

  network_profile {

    network_plugin = "azure"

    load_balancer_sku = "standard"

    network_policy = "azure"

    service_cidr = "172.16.0.0/16"

    dns_service_ip = "172.16.0.10"
  }

  oms_agent {

    log_analytics_workspace_id = var.log_analytics_workspace_id
  }

  tags = {
    Environment = "Student"
    Project     = "CloudNexus"
  }
}

resource "azurerm_role_assignment" "acr_pull" {

  scope = var.acr_id

  role_definition_name = "AcrPull"

  principal_id = azurerm_kubernetes_cluster.aks.kubelet_identity[0].object_id
}