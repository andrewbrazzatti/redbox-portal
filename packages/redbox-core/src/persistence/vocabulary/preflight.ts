import { persistenceIndexPreflight } from '../indexPreflight.js';
import { vocabularyIndexes } from './indexDescriptors.js';
export { vocabularyIndexes } from './indexDescriptors.js';
import { vocabularyFields } from './fields.js';

const preflight = persistenceIndexPreflight({
  collections: { mongodb: Object.keys(vocabularyFields) },
  indexes: vocabularyIndexes,
  alternative: index => ({
    ...index,
    unique: true,
    sparse: index.collection === 'vocabulary' && ['rvaSourceKey_1', 'figshareSourceKey_1'].includes(index.name),
  }),
});
export const inspectVocabularyPersistence = preflight.inspect;
export const ensureVocabularyPersistenceIndexes = preflight.ensure;
