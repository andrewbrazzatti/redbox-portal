import { createRequire } from 'node:module';
import { coreModuleUrl } from '../../utilities/modulePaths.mjs';
import type { MongoFilterExpr } from '@prisma/orm-mongo/query-ast';
import type { FieldOperation } from '@prisma/orm-mongo/orm';
import type { StoragePrismaClient } from '../prisma/client.js';

const loadStorageModule = createRequire(new URL('persistence/storage/prismaAdapter.js', coreModuleUrl));

/** Lazy first-party adapter seam; importing core never loads the Prisma engine. @internal */
export function prismaModelFilter(
  ...args: Parameters<typeof import('../prisma/modelFilter.js').prismaModelFilter>
): MongoFilterExpr {
  const model: typeof import('../prisma/modelFilter.js') = loadStorageModule('../prisma/modelFilter');
  return model.prismaModelFilter(...args);
}
/** Catalog inspection is acquired only after persistence initialization. @internal */
export function persistenceCollections(
  ...args: Parameters<typeof import('../prisma/catalog.js').persistenceCollections>
): ReturnType<typeof import('../prisma/catalog.js').persistenceCollections> {
  const catalog: typeof import('../prisma/catalog.js') = loadStorageModule('../prisma/catalog');
  return catalog.persistenceCollections(...args);
}
/** Scoped index inspection for concrete hook adapters. @internal */
export function persistenceCollectionIndexes(
  ...args: Parameters<typeof import('../prisma/catalog.js').persistenceCollectionIndexes>
) {
  const catalog: typeof import('../prisma/catalog.js') = loadStorageModule('../prisma/catalog');
  return catalog.persistenceCollectionIndexes(...args);
}
/** Wrapper-only maintenance factory; does not acquire clients on import. @internal */
export function prismaRecordRevisionBatches(client: StoragePrismaClient) {
  const revisions: typeof import('./PrismaRecordRevisionMaintenance.js') = loadStorageModule(
    './PrismaRecordRevisionMaintenance'
  );
  return revisions.prismaRecordRevisionBatches(client);
}

/** Model field operations for the first-party record protocol; no native pipeline support. @internal */
export function prismaRecordFieldOperations(
  ...args: Parameters<typeof import('../prisma/recordOperations.js').prismaRecordFieldOperations>
): FieldOperation[] {
  const records: typeof import('../prisma/recordOperations.js') = loadStorageModule('../prisma/recordOperations');
  return records.prismaRecordFieldOperations(...args);
}

/** Preserve native serialization for supplied record values. @internal */
export function prismaRecordValues(
  ...args: Parameters<typeof import('../prisma/recordOperations.js').prismaRecordValues>
) {
  const records: typeof import('../prisma/recordOperations.js') = loadStorageModule('../prisma/recordOperations');
  return records.prismaRecordValues(...args);
}

/** Presence-preserving lifecycle read/removal through public typed Prisma plans. @internal */
export function prismaRecordSnapshot(
  ...args: Parameters<typeof import('../prisma/recordOperations.js').prismaRecordSnapshot>
) {
  const records: typeof import('../prisma/recordOperations.js') = loadStorageModule('../prisma/recordOperations');
  return records.prismaRecordSnapshot(...args);
}
