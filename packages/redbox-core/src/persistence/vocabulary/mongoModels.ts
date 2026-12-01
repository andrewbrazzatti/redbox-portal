import { field, model } from '@prisma/orm-mongo/contract-builder';

export const vocabularyMongoModels = {
  Vocabulary: model('Vocabulary', {
    collection: 'vocabulary',
    fields: {
      _id: field.objectId(),
      name: field.string().optional(),
      description: field.string().optional(),
      type: field.string().optional(),
      source: field.string().optional(),
      sourceId: field.string().optional(),
      sourceVersionId: field.string().optional(),
      lastSyncedAt: field.string().optional(),
      slug: field.string().optional(),
      owner: field.string().optional(),
      branding: field.objectId().optional(),
      rvaSourceKey: field.string().optional(),
      figshareSourceKey: field.string().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
  }),
  VocabularyEntry: model('VocabularyEntry', {
    collection: 'vocabularyentry',
    fields: {
      _id: field.objectId(),
      vocabulary: field.objectId().optional(),
      label: field.string().optional(),
      labelLower: field.string().optional(),
      value: field.string().optional(),
      valueLower: field.string().optional(),
      parent: field.objectId().optional(),
      identifier: field.string().optional(),
      order: field.double().optional(),
      historical: field.bool().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
  }),
};
