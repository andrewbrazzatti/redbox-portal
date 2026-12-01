import { prismaModelRow } from '../prisma/modelRow.js';
import { coercePersistenceScalar, persistenceQueryFields, persistenceStringBounds } from '../scalars.js';
import { legacyModelPage } from '../pagination.js';
import type { CorePrismaClient } from '../prisma/client.js';
import { prismaModelValues } from '../prisma/modelValues.js';
import { mongoRepositoryDocuments } from '../prisma/mongoRepositoryDocuments.js';
import type { PostgresqlDocumentPage } from '../prisma/postgresqlDocuments.js';
import type { HarvestCollection } from './physical.js';
import { prismaHarvestCounters } from './PrismaHarvestCounters.js';
import type {
  HarvestRepositories,
  HarvestRunRow,
  HarvestChunkRow,
  HarvestEventRow,
  HarvestRunFilter,
} from '../../records/HarvestRepositories.js';
import { encodeHarvest, harvestId as id, harvestOperation } from './physical.js';

type Values = Record<string, unknown>;
type Counters = Pick<HarvestRepositories['runs'], 'completeChunkCounters' | 'incrementDuplicateChunks'>;
interface HarvestDocuments {
  create(collection: HarvestCollection, values: Values): Promise<Values>;
  find(collection: HarvestCollection, where: Values): Promise<Values | null>;
  list(collection: HarvestCollection, where: Values, page?: PostgresqlDocumentPage): Promise<Values[]>;
  update(collection: HarvestCollection, where: Values, values: Values): Promise<Values | null>;
  count(collection: HarvestCollection, where: Values): Promise<number>;
  delete(collection: HarvestCollection, where: Values, many: boolean): Promise<unknown>;
  appendEvents(values: Values[]): Promise<void>;
}

export function prismaHarvestRepositories(client: CorePrismaClient): HarvestRepositories {
  return harvestRepositories(
    {
      ...mongoRepositoryDocuments(client),
      async appendEvents(values) {
        await client.orm.harvestrecordevent.createAll(values.map(prismaModelValues)).toArray();
      },
    },
    prismaHarvestCounters(client)
  );
}

export function harvestRepositories(documents: HarvestDocuments, counters: Counters): HarvestRepositories {
  const runs = 'harvestrun';
  const chunks = 'harvestrunchunk';
  const events = 'harvestrecordevent';
  const runFilter = (filter: HarvestRunFilter): Values => {
    const { startedAt, ...dimensions } = filter;
    return {
      ...persistenceQueryFields(dimensions),
      ...(startedAt === undefined ? {} : { startedAt: persistenceStringBounds(startedAt) }),
    };
  };
  return {
    runs: {
      findRun: lookup =>
        harvestOperation(async () => {
          const { id: identity, ...dimensions } = lookup;
          return prismaModelRow<HarvestRunRow>(
            await documents.find(runs, {
              ...persistenceQueryFields(dimensions),
              ...(identity === undefined ? {} : { _id: id(identity) }),
            })
          );
        }),
      createRun: values =>
        harvestOperation(async () =>
          prismaModelRow<HarvestRunRow>(await documents.create(runs, encodeHarvest(runs, values)))!
        ),
      listRuns: (filter, skip, limit) =>
        harvestOperation(async () => {
          const page = legacyModelPage(skip, limit);
          if (page.limit === 0) return [];
          const rows = await documents.list(runs, runFilter(filter), {
            sort: { startedAt: -1 },
            start: page.skip,
            rows: page.limit,
          });
          return rows.map(row => prismaModelRow<HarvestRunRow>(row)!);
        }),
      countRuns: filter => harvestOperation(() => documents.count(runs, runFilter(filter))),
      completeChunkCounters: (...args) => harvestOperation(() => counters.completeChunkCounters(...args)),
      incrementDuplicateChunks: (...args) => harvestOperation(() => counters.incrementDuplicateChunks(...args)),
      removeRun: identity =>
        harvestOperation(async () => {
          await documents.delete(runs, { _id: id(identity) }, false);
        }),
    },
    chunks: {
      findAttempts: (runId, contentHash) =>
        harvestOperation(async () => {
          const rows = await documents.list(chunks, persistenceQueryFields({ runId, contentHash }), {
            sort: { attempt: -1 },
          });
          return rows.map(row => prismaModelRow<HarvestChunkRow>(row)!);
        }),
      listForRun: (runId, brandId, limit) =>
        harvestOperation(async () => {
          const page = legacyModelPage(0, limit);
          if (page.limit === 0) return [];
          const rows = await documents.list(chunks, persistenceQueryFields({ runId, brandId }), {
            sort: { submittedAt: 1 },
            rows: page.limit,
          });
          return rows.map(row => prismaModelRow<HarvestChunkRow>(row)!);
        }),
      createAttempt: values =>
        harvestOperation(async () =>
          prismaModelRow<HarvestChunkRow>(await documents.create(chunks, encodeHarvest(chunks, values)))!
        ),
      reviseAttempt: (identity, values) =>
        harvestOperation(async () =>
          prismaModelRow<HarvestChunkRow>(
            await documents.update(chunks, { _id: id(identity) }, encodeHarvest(chunks, values, true))
          )
        ),
      removeForRun: runId =>
        harvestOperation(async () => {
          await documents.delete(chunks, persistenceQueryFields({ runId }), true);
        }),
    },
    events: {
      appendEvents: values =>
        harvestOperation(async () => {
          if (values.length) {
            const now = new Date().toISOString();
            await documents.appendEvents(values.map(value => encodeHarvest(events, value, false, now)));
          }
        }),
      listCheckpointed: (runId, brandId, chunkIds) =>
        harvestOperation(async () => {
          const rows = await documents.list(
            events,
            {
              ...persistenceQueryFields({ runId, brandId }),
              chunkId: {
                $in: chunkIds
                  .filter(value => value !== undefined)
                  .map(value => coercePersistenceScalar(value, 'string')),
              },
            },
            { sort: { createdAt: 1 } }
          );
          return rows.map(row => prismaModelRow<HarvestEventRow>(row)!);
        }),
      listEvents: (filter, skip, limit, ascending = false) =>
        harvestOperation(async () => {
          const page = legacyModelPage(skip, limit);
          if (page.limit === 0) return [];
          const rows = await documents.list(events, persistenceQueryFields(filter), {
            sort: { createdAt: ascending ? 1 : -1 },
            start: page.skip,
            rows: page.limit,
          });
          return rows.map(row => prismaModelRow<HarvestEventRow>(row)!);
        }),
      countEvents: filter => harvestOperation(() => documents.count(events, persistenceQueryFields(filter))),
      removeForRun: runId =>
        harvestOperation(async () => {
          await documents.delete(events, persistenceQueryFields({ runId }), true);
        }),
    },
  };
}
