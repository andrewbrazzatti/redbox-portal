import type { ConfigurationRepositories } from './ConfigurationRepositories.js';
import { definePersistenceGroup } from '../groupRuntime.js';
import { prismaDatabase } from '../runtime.js';

const group = definePersistenceGroup<ConfigurationRepositories>('configuration', async app => {
  const { inspectConfigurationPersistence } = await import('./preflight.js');
  const { requirePersistenceIndex } = await import('../indexes.js');
  (await inspectConfigurationPersistence(app)).forEach(requirePersistenceIndex);
  const {
    prismaConfigurationRepositories,
  } = await import('./PrismaConfigurationRepositories.js');
  const repositories: ConfigurationRepositories = prismaConfigurationRepositories(await prismaDatabase(app, 'mongodb'));
  return repositories;
});

export const initializeConfigurationPersistence = group.initialize;
export const getConfigurationRepositories = group.get;
