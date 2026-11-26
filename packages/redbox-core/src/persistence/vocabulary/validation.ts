import { vocabularyFields } from './fields.js';
import { normalizePersistenceFields } from '../fieldNormalization.js';
import type { VocabularyValues } from './VocabularyRepositories.js';

export const normalizeVocabularyFields = (
  collection: string,
  values: VocabularyValues,
  patch: boolean
): VocabularyValues => normalizePersistenceFields(vocabularyFields[collection], values, patch);
