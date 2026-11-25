import type { HarvestRepositories } from './HarvestRepositories';
import { definePersistenceGroup } from '../groupRuntime';
import { prismaDatabase } from '../runtime';

const group = definePersistenceGroup<HarvestRepositories>('harvest', async app => {
  const { inspectHarvestPersistence } = await import('./preflight.js');
  const { requirePersistenceIndex } = await import('../indexes.js');
  (await inspectHarvestPersistence(app)).forEach(requirePersistenceIndex);
  const {
    prismaHarvestRepositories,
  } = await import('./PrismaHarvestRepositories.js');
  const repositories: HarvestRepositories = prismaHarvestRepositories(await prismaDatabase(app, 'mongodb'));
  return repositories;
});

export const initializeHarvestPersistence = group.initialize;
export const getHarvestRepositories = group.get;
