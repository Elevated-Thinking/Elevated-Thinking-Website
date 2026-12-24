using './main.bicep'

param resourceGroupName = 'rg-elevated-thinking-website'
param staticWebAppName = 'elevated-thinking-website-swa'
param location = 'eastus2'
param sku = 'Free'
param tags = {
  application: 'elevated-thinking-website'
  environment: 'production'
  managedBy: 'bicep'
}
