import { defineContract } from '@prisma/orm-mongo/contract-builder';
import { brandingConfigHistoryModel } from '../branding/mongoModels.ts';
import { storageMongoModels } from '../storage/mongoModels.ts';
import { recordSchemaMongoModels } from '../recordSchema/mongoModels.ts';
import { auditMongoModels } from '../audit/mongoModels.ts';

export { recordFields } from '../storage/mongoModels.ts';

export const contract: ReturnType<typeof defineContract> = defineContract({
  models: {
    Record: storageMongoModels.Record,
    DeletedRecord: storageMongoModels.DeletedRecord,
    RecordIdentity: storageMongoModels.RecordIdentity,
    RecordSchemaArtifact: recordSchemaMongoModels.RecordSchemaArtifact,
    RecordSchemaReference: recordSchemaMongoModels.RecordSchemaReference,
    RecordAudit: auditMongoModels.RecordAudit,
    IntegrationAudit: auditMongoModels.IntegrationAudit,
    BrandingConfigHistory: brandingConfigHistoryModel,
  },
});
