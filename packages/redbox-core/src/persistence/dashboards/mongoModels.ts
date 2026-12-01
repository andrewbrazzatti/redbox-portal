import { field, model, index } from '@prisma/orm-mongo/contract-builder';

export const dashboardsMongoModels = {
  DashboardType: model('DashboardType', {
    collection: 'dashboardtype',
    fields: {
      _id: field.objectId(),
      key: field.string().optional(),
      name: field.string().optional(),
      branding: field.objectId().optional(),
      description: field.string().optional(),
      formatRules: field.json().optional(),
      tableConfig: field.json().optional(),
      searchable: field.bool().optional(),
      system: field.bool().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
    indexes: [index({ key: 1 }, { unique: true, name: 'dashboardtype_key_unique' })],
  }),
  DashboardConfiguration: model('DashboardConfiguration', {
    collection: 'dashboardconfiguration',
    fields: {
      _id: field.objectId(),
      branding: field.string().optional(),
      revision: field.double().optional(),
      configData: field.json().optional(),
      provenance: field.json().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
    indexes: [index({ branding: 1 }, { unique: true, name: 'branding_1' })],
  }),
};
