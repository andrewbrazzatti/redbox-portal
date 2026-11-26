import type { BrandingRepository } from './BrandingRepository.js';
import { definePersistenceGroup } from '../groupRuntime.js';
import { prismaDatabase } from '../runtime.js';

const group = definePersistenceGroup<BrandingRepository>('branding', async app => {
  const { inspectBrandingPersistence } = await import('./preflight.js');
  const { requirePersistenceIndex } = await import('../indexes.js');
  (await inspectBrandingPersistence(app)).forEach(requirePersistenceIndex);
  const { prismaBrandingRepository } =
    await import('./PrismaBrandingRepository.js');
  const repository: BrandingRepository = prismaBrandingRepository(
    await prismaDatabase(app, 'mongodb'),
    await prismaDatabase(app, 'redboxStorage'),
    app
  );
  return repository;
});

export const initializeBrandingPersistence = group.initialize;
export const getBrandingRepository = group.get;
