import type { AttachmentAuditInput } from './PrismaAttachments.js';
import type { PersistenceOwner } from '../owner.js';
import type { StorageRepositories } from './StorageRepositories.js';
import { definePersistenceGroup } from '../groupRuntime.js';
import { prismaDatabase } from '../runtime.js';
import { PersistenceError } from '../errors.js';

const audits = new WeakMap<PersistenceOwner, AttachmentAuditInput>();
const group = definePersistenceGroup<StorageRepositories>(
  'storage',
  async app => {
    const { inspectStoragePersistence } = await import('./preflight.js');
    const { requirePersistenceIndex } = await import('../indexes.js');
    (await inspectStoragePersistence(app)).forEach(requirePersistenceIndex);
    const { Services: Native } = await import('./PrismaAttachments.js');
    const { prismaCounterRepository } =
      await import('./PrismaCounterRepository.js');
    const { prismaRecordRepository } = await import('./PrismaRecordRepository.js');
    const repository: StorageRepositories = {
      attachments: new Native.PrismaAttachmentRepository(
        await prismaDatabase(app, 'mongodb'),
        audits.get(app) ?? { log: { error: message => app.log.warn(message) } }
      ),
      counters: prismaCounterRepository(await prismaDatabase(app, 'mongodb')),
      records: prismaRecordRepository(await prismaDatabase(app, 'redboxStorage')),
    };
    return repository;
  },
  (error, name) => {
    if (error instanceof PersistenceError) throw error;
    if (
      [
        'find',
        'count',
        'findByOid',
        'findUnresolvedByOid',
        'findUnresolvedByStagingFileId',
        'findOneByStorageKey',
        'hasCleanupClaim',
      ].includes(name)
    )
      throw new PersistenceError(
        'storage-read',
        'Storage read is unavailable. Review datastore connectivity and permissions.'
      );
    throw new PersistenceError(
      'storage-unknown',
      'Staged attachment operation failed with an unknown outcome. Reconcile its journal before retrying.'
    );
  }
);

export async function initializeStoragePersistence(app: PersistenceOwner, audit?: AttachmentAuditInput): Promise<void> {
  if (audit) audits.set(app, audit);
  await group.initialize(app);
}
export const getStorageRepositories = group.get;
