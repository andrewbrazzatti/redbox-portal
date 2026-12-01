import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, number, referenceFields } from '../referenceFields.ts';

export const vocabularyPostgresModels = {
  Vocabulary: model('Vocabulary', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      _extensions: field.json().optional(),
      name: text().optional(),
      description: text().optional(),
      type: text().optional(),
      source: text().optional(),
      sourceId: text().optional(),
      sourceVersionId: text().optional(),
      lastSyncedAt: text().optional(),
      slug: text().optional(),
      owner: text().optional(),
      branding: text().optional(),
      rvaSourceKey: text().optional(),
      figshareSourceKey: text().optional(),
    },
  }).sql({ table: 'vocabulary' }),
  VocabularyEntry: model('VocabularyEntry', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      _extensions: field.json().optional(),
      vocabulary: text().optional(),
      label: text().optional(),
      labelLower: text().optional(),
      value: text().optional(),
      valueLower: text().optional(),
      parent: text().optional(),
      identifier: text().optional(),
      order: number().optional(),
      historical: field.boolean().optional(),
    },
  }).sql({ table: 'vocabularyentry' }),
};
