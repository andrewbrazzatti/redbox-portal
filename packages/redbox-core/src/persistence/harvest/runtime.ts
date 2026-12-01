import type { HarvestRepositories } from '../../records/HarvestRepositories.js';
import { definePersistenceGroup } from '../groupRuntime.js';
import { prismaDatabase } from '../runtime.js';
import { postgresqlRepositoryUrl } from '../prisma/postgresqlSelection.js';

const group = definePersistenceGroup<HarvestRepositories>('harvest', async app => {
  const { inspectHarvestPersistence } = await import('./preflight.js');
  const { requirePersistenceIndex } = await import('../indexes.js');
  (await inspectHarvestPersistence(app)).forEach(requirePersistenceIndex);
  const url = postgresqlRepositoryUrl(app, 'harvest');
  if (url) {
    const { postgresqlPrismaDatabase } = await import('../postgresqlRuntime.js');
    const { postgresqlHarvestRepositories } = await import('./PostgresqlHarvestRepositories.js');
    return postgresqlHarvestRepositories(await postgresqlPrismaDatabase(app, url));
  }
  const { prismaHarvestRepositories } = await import('./PrismaHarvestRepositories.js');
  const repositories: HarvestRepositories = prismaHarvestRepositories(await prismaDatabase(app, 'mongodb'));
  return repositories;
});

export const initializeHarvestPersistence = group.initialize;
export const getHarvestRepositories = group.get;
