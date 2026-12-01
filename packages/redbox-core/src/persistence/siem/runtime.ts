import type { SiemRepository } from '../../integrations/siem/SiemRepository.js';
import { definePersistenceGroup } from '../groupRuntime.js';
import { prismaDatabase } from '../runtime.js';
import { postgresqlRepositoryUrl } from '../prisma/postgresqlSelection.js';

const group = definePersistenceGroup<SiemRepository>('siem', async app => {
  const { inspectSiemPersistence } = await import('./preflight.js');
  const { requirePersistenceIndex } = await import('../indexes.js');
  (await inspectSiemPersistence(app)).forEach(requirePersistenceIndex);
  const url = postgresqlRepositoryUrl(app, 'siem');
  if (url) {
    const { postgresqlPrismaDatabase } = await import('../postgresqlRuntime.js');
    const { postgresqlSiemRepository } = await import('./PostgresqlSiemRepository.js');
    return postgresqlSiemRepository(await postgresqlPrismaDatabase(app, url));
  }
  const { prismaSiemRepository } = await import('./PrismaSiemRepository.js');
  const repository: SiemRepository = prismaSiemRepository(await prismaDatabase(app, 'mongodb'));
  return repository;
});

export const initializeSiemPersistence = group.initialize;
export const getSiemRepository = group.get;
