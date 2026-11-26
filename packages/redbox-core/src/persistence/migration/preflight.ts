import type { PersistenceOwner } from '../owner.js';
import { persistenceIndexPreflight } from '../indexPreflight.js';
import type { PersistenceIndex } from '../indexes.js';

export const migrationLedgerIndex: PersistenceIndex = {
  datastore: 'mongodb',
  collection: 'migration',
  name: 'migration_name_unique',
  keys: { name: 1 },
  unique: true,
};
const preflight = persistenceIndexPreflight({
  collections: { mongodb: ['migration'] },
  indexes: [migrationLedgerIndex],
});
export const inspectMigrationPersistence = async (app: PersistenceOwner) => (await preflight.inspect(app))[0];
export const ensureMigrationPersistenceIndex = async (app: PersistenceOwner) => (await preflight.ensure(app))[0];
