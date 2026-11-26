import type { ProgressRepositories } from './ProgressRepositories.js';
import { definePersistenceGroup } from '../groupRuntime.js';
import { prismaDatabase } from '../runtime.js';

const group = definePersistenceGroup<ProgressRepositories>('progress', async app => {
  const { inspectProgressPersistence } = await import('./preflight.js');
  const { requirePersistenceIndex } = await import('../indexes.js');
  (await inspectProgressPersistence(app)).forEach(requirePersistenceIndex);
  const {
    prismaProgressRepositories,
  } = await import('./PrismaProgressRepositories.js');
  const repositories: ProgressRepositories = prismaProgressRepositories(await prismaDatabase(app, 'mongodb'));
  return repositories;
});

export const initializeProgressPersistence = group.initialize;
export const getProgressRepositories = group.get;
