import type { FigshareSyncRepository } from './FigshareSyncRepository.js';
import { definePersistenceGroup } from '../groupRuntime.js';
import { prismaDatabase } from '../runtime.js';

const group = definePersistenceGroup<FigshareSyncRepository>('figshare', async app => {
  const { inspectFigsharePersistence } = await import('./preflight.js');
  const { requirePersistenceIndex } = await import('../indexes.js');
  (await inspectFigsharePersistence(app)).forEach(requirePersistenceIndex);
  const { prismaFigshareRepository } =
    await import('./PrismaFigshareRepository.js');
  const repository: FigshareSyncRepository = prismaFigshareRepository(await prismaDatabase(app, 'mongodb'));
  return repository;
});

export const initializeFigsharePersistence = group.initialize;
export const getFigshareSyncRepository = group.get;
