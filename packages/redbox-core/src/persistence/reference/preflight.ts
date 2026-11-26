import { persistenceIndexPreflight } from '../indexPreflight.js';
import type { PersistenceIndex } from '../indexes.js';
import { referenceFields, keyedReferences } from './physical.js';

export const referenceIndexes: readonly PersistenceIndex[] = keyedReferences.map(collection => ({
  datastore: 'mongodb',
  collection,
  name: `${collection}_key_unique`,
  keys: { key: 1 },
  unique: true,
}));
const preflight = persistenceIndexPreflight({
  collections: { mongodb: Object.keys(referenceFields) },
  indexes: referenceIndexes,
});
export const inspectReferencePersistence = preflight.inspect;
export const ensureReferencePersistenceIndexes = preflight.ensure;
