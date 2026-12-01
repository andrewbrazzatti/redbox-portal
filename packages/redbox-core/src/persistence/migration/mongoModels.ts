import { field, model, index } from '@prisma/orm-mongo/contract-builder';

export const migrationMongoModels = {
  Migration: model('Migration', {
    collection: 'migration',
    fields: {
      _id: field.objectId(),
      name: field.string(),
      source: field.string().optional(),
      appVersion: field.string().optional(),
      ranAt: field.double(),
      durationMs: field.double().optional(),
      executedBy: field.string().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
    indexes: [index({ name: 1 }, { unique: true, name: 'migration_name_unique' })],
  }),
};
