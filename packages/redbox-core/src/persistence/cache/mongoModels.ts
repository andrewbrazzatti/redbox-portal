import { field, model, index } from '@prisma/orm-mongo/contract-builder';

export const cacheMongoModels = {
  CacheEntry: model('CacheEntry', {
    collection: 'cacheentry',
    fields: {
      _id: field.objectId(),
      name: field.string(),
      data: field.json().optional(),
      // A number, not Date or Int32 (which would impose a 2038 limit).
      ts_added: field.double(),
      // Legacy documents can omit these. The adapter supplies ISO strings.
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
    indexes: [index({ name: 1 }, { unique: true, name: 'cacheentry_name_unique' })],
  }),
};
