import { field, model, index } from '@prisma/orm-mongo/contract-builder';

export const recordTypesMongoModels = {
  RecordType: model('RecordType', {
    collection: 'recordtype',
    fields: {
      _id: field.objectId(),
      key: field.string().optional(),
      name: field.string().optional(),
      branding: field.objectId().optional(),
      packageType: field.string().optional(),
      searchCore: field.string().optional(),
      searchFilters: field.json().optional(),
      searchable: field.bool().optional(),
      transferResponsibility: field.json().optional(),
      relatedTo: field.json().optional(),
      hooks: field.json().optional(),
      dashboard: field.json().optional(),
      recordValidation: field.json().optional(),
      concurrentModification: field.json().optional(),
      recordSchema: field.json().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
    indexes: [index({ key: 1 }, { unique: true, name: 'recordtype_key_unique' })],
  }),
};
