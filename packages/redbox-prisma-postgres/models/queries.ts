import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, referenceFields } from '../referenceFields.ts';

export const queriesPostgresModels = {
  RBReport: model('RBReport', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      key: text().optional().unique(),
      name: text().optional(),
      title: text().optional(),
      branding: text().optional(),
      reportSource: text().optional(),
      solrQuery: field.json().optional(),
      databaseQuery: field.json().optional(),
      filter: field.json().optional(),
      columns: field.json().optional(),
    },
  }).sql({ table: 'report' }),
  NamedQuery: model('NamedQuery', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      key: text().optional().unique(),
      name: text().optional(),
      branding: text().optional(),
      mongoQuery: text().optional(),
      queryParams: text().optional(),
      collectionName: text().optional(),
      resultObjectMapping: text().optional(),
      brandIdFieldPath: text().optional(),
      sort: text().optional(),
      expandRelations: field.boolean().optional(),
      relatedRecordFilters: text().optional(),
    },
  }).sql({ table: 'namedquery' }),
};
