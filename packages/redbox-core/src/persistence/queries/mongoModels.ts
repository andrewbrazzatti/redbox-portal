import { field, model, index } from '@prisma/orm-mongo/contract-builder';

export const queriesMongoModels = {
  RBReport: model('RBReport', {
    collection: 'report',
    fields: {
      _id: field.objectId(),
      key: field.string().optional(),
      name: field.string().optional(),
      title: field.string().optional(),
      branding: field.objectId().optional(),
      reportSource: field.string().optional(),
      solrQuery: field.json().optional(),
      databaseQuery: field.json().optional(),
      filter: field.json().optional(),
      columns: field.json().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
    indexes: [index({ key: 1 }, { unique: true, name: 'report_key_unique' })],
  }),
  NamedQuery: model('NamedQuery', {
    collection: 'namedquery',
    fields: {
      _id: field.objectId(),
      key: field.string().optional(),
      name: field.string().optional(),
      branding: field.objectId().optional(),
      mongoQuery: field.string().optional(),
      queryParams: field.string().optional(),
      collectionName: field.string().optional(),
      resultObjectMapping: field.string().optional(),
      brandIdFieldPath: field.string().optional(),
      sort: field.string().optional(),
      expandRelations: field.bool().optional(),
      relatedRecordFilters: field.string().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
    indexes: [index({ key: 1 }, { unique: true, name: 'namedquery_key_unique' })],
  }),
};
