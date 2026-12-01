import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, referenceFields } from '../referenceFields.ts';

export const recordTypesPostgresModels = {
  RecordType: model('RecordType', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      key: text().optional().unique(),
      name: text().optional(),
      branding: text().optional(),
      packageType: text().optional(),
      searchCore: text().optional(),
      searchFilters: field.json().optional(),
      searchable: field.boolean().optional(),
      transferResponsibility: field.json().optional(),
      relatedTo: field.json().optional(),
      hooks: field.json().optional(),
      dashboard: field.json().optional(),
      recordValidation: field.json().optional(),
      concurrentModification: field.json().optional(),
      recordSchema: field.json().optional(),
    },
  }).sql({ table: 'recordtype' }),
};
