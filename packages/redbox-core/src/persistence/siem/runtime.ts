import type { SiemRepository } from './SiemRepository.js';
import { definePersistenceGroup } from '../groupRuntime.js';
import { prismaDatabase } from '../runtime.js';

const group = definePersistenceGroup<SiemRepository>('siem', async app => {
  const { inspectSiemPersistence } = await import('./preflight.js');
  const { requirePersistenceIndex } = await import('../indexes.js');
  (await inspectSiemPersistence(app)).forEach(requirePersistenceIndex);
  const { prismaSiemRepository } = await import('./PrismaSiemRepository.js');
  const repository: SiemRepository = prismaSiemRepository(await prismaDatabase(app, 'mongodb'));
  return repository;
});

export const initializeSiemPersistence = group.initialize;
export const getSiemRepository = group.get;
