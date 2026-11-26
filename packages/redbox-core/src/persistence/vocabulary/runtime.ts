import type { VocabularyRepositories } from './VocabularyRepositories.js';
import { definePersistenceGroup } from '../groupRuntime.js';
import { prismaDatabase } from '../runtime.js';

const group = definePersistenceGroup<VocabularyRepositories>('vocabulary', async app => {
  const { inspectVocabularyPersistence } = await import('./preflight.js');
  const { requirePersistenceIndex } = await import('../indexes.js');
  (await inspectVocabularyPersistence(app)).forEach(requirePersistenceIndex);
  const { prismaVocabularyRepositories } =
    await import('./PrismaVocabularyRepositories.js');
  const { findVocabularyBrand } = await import('./BrandingLookup.js');
  const repositories: VocabularyRepositories = prismaVocabularyRepositories(
    await prismaDatabase(app, 'mongodb'),
    name => findVocabularyBrand(app, name)
  );
  return repositories;
});

export const initializeVocabularyPersistence = group.initialize;
export const getVocabularyRepositories = group.get;
