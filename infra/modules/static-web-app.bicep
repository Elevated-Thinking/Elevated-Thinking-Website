@description('Name of the Static Web App.')
param name string

@description('Region for the Static Web App.')
param location string

@description('Static Web Apps hosting plan.')
@allowed(['Free', 'Standard'])
param sku string

@description('Tags applied to the Static Web App.')
param tags object = {}

// No repository is linked, so Azure does not generate its own workflow; GitHub
// Actions deploys with the deployment token. Custom domains are managed in the
// Static Web App settings because binding one waits on a manual DNS record.
resource staticWebApp 'Microsoft.Web/staticSites@2025-03-01' = {
  name: name
  location: location
  tags: tags
  sku: {
    name: sku
    tier: sku
  }
  properties: {
    allowConfigFileUpdates: true
    // Pull request previews are staging environments.
    stagingEnvironmentPolicy: 'Enabled'
  }
}

output name string = staticWebApp.name
output defaultHostname string = staticWebApp.properties.defaultHostname
