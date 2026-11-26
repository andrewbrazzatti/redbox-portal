import { persistenceIndexPreflight } from '../indexPreflight.js';
import { brandingIndexes } from './indexDescriptors.js';
export { brandingIndexes } from './indexDescriptors.js';

const preflight = persistenceIndexPreflight({
  collections: { mongodb: ['brandingconfig'], redboxStorage: ['brandingconfighistory'] },
  indexes: brandingIndexes,
  alternative: index => ({ ...index, unique: true, sparse: false }),
});
export const inspectBrandingPersistence = preflight.inspect;
export const ensureBrandingPersistenceIndexes = preflight.ensure;
