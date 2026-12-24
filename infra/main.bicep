targetScope = 'subscription'

@description('Resource group that holds the website.')
param resourceGroupName string

@description('Name of the Static Web App.')
param staticWebAppName string

@description('Region for the resource group and the Static Web App. Production content is distributed globally regardless.')
param location string

@description('Static Web Apps hosting plan.')
@allowed(['Free', 'Standard'])
param sku string = 'Free'

@description('Tags applied to every resource.')
param tags object = {}

resource websiteResourceGroup 'Microsoft.Resources/resourceGroups@2024-03-01' = {
  name: resourceGroupName
  location: location
  tags: tags
}

module staticWebApp 'modules/static-web-app.bicep' = {
  scope: websiteResourceGroup
  params: {
    name: staticWebAppName
    location: location
    sku: sku
    tags: tags
  }
}

output resourceGroupName string = websiteResourceGroup.name
output staticWebAppName string = staticWebApp.outputs.name
output defaultHostname string = staticWebApp.outputs.defaultHostname
