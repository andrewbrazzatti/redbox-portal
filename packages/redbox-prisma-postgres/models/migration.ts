import { model } from '@prisma/orm-postgres/contract-builder';
import { text, number } from '../referenceFields.ts';

export const migrationPostgresModels = {
  Migration: model('Migration', {
    namespace: 'redbox',
    fields: {
      id: text().column('_id').id(),
      name: text().unique(),
      source: text().optional(),
      appVersion: text().optional(),
      ranAt: number(),
      durationMs: number().optional(),
      executedBy: text().optional(),
      createdAt: text().optional(),
      updatedAt: text().optional(),
    },
  }).sql({ table: 'migration' }),
};
