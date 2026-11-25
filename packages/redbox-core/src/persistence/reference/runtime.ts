import type { ReferenceRepositories } from './ReferenceRepositories';
import { definePersistenceGroup } from '../groupRuntime';
import { prismaDatabase } from '../runtime';

const group = definePersistenceGroup<ReferenceRepositories>('reference', async app => {
  const { inspectReferencePersistence } = await import('./preflight.js');
  const { requirePersistenceIndex } = await import('../indexes.js');
  (await inspectReferencePersistence(app)).forEach(requirePersistenceIndex);
  const {
    prismaReferenceRepositories,
  } = await import('./PrismaReferenceRepositories.js');
  const repositories: ReferenceRepositories = prismaReferenceRepositories(await prismaDatabase(app, 'mongodb'));
  return repositories;
});

export const initializeReferencePersistence = group.initialize;
export const getReferenceRepositories = group.get;
