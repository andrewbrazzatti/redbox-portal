import { persistenceIndexPreflight } from '../indexPreflight.js';
import type { PersistenceIndex } from '../indexes.js';
import { progressFields } from './physical.js';

export const progressIndexes: readonly PersistenceIndex[] = [];
const preflight = persistenceIndexPreflight({
  collections: { mongodb: Object.keys(progressFields) },
  indexes: progressIndexes,
});
export const inspectProgressPersistence = preflight.inspect;
export const ensureProgressPersistenceIndexes = preflight.ensure;
