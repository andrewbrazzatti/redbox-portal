import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, number, referenceFields } from '../referenceFields.ts';

export const dashboardsPostgresModels = {
  DashboardType: model('DashboardType', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      key: text().optional().unique(),
      name: text().optional(),
      branding: text().optional(),
      description: text().optional(),
      formatRules: field.json().optional(),
      tableConfig: field.json().optional(),
      searchable: field.boolean().optional(),
      system: field.boolean().optional(),
    },
  }).sql({ table: 'dashboardtype' }),
  DashboardConfiguration: model('DashboardConfiguration', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      branding: text().optional().unique(),
      revision: number().optional(),
      configData: field.json().optional(),
      provenance: field.json().optional(),
    },
  }).sql({ table: 'dashboardconfiguration' }),
};
