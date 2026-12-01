import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, number } from '../referenceFields.ts';

export const cachePostgresModels = {
  CacheEntry: model('CacheEntry', {
    namespace: 'redbox',
    fields: {
      id: text().column('_id').id(),
      name: text().unique(),
      data: field.json().optional(),
      ts_added: number(),
      createdAt: text().optional(),
      updatedAt: text().optional(),
    },
  }).sql({ table: 'cacheentry' }),
};
