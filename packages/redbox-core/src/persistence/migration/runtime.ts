import type { MigrationLedgerRepository } from './MigrationLedgerRepository.js';
import { definePersistenceGroup } from '../groupRuntime.js';
import { prismaDatabase } from '../runtime.js';

const group = definePersistenceGroup<MigrationLedgerRepository>('migration', async app => {
  const { inspectMigrationPersistence } = await import('./preflight.js');
  const { requirePersistenceIndex } = await import('../indexes.js');
  requirePersistenceIndex(await inspectMigrationPersistence(app));
  const {
    PrismaMigrationLedgerRepository,
  } = await import('./PrismaMigrationLedgerRepository.js');
  const concrete: MigrationLedgerRepository = new PrismaMigrationLedgerRepository(await prismaDatabase(app, 'mongodb'));
  return concrete;
});

export const initializeMigrationPersistence = group.initialize;
export const getMigrationLedgerRepository = group.get;
