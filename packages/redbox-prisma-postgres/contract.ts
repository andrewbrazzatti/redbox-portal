import { defineContract } from '@prisma/orm-postgres/contract-builder';
import { brandingModels, brandingPostgresModels } from './models/branding.ts';
import { cachePostgresModels } from './models/cache.ts';
import { migrationPostgresModels } from './models/migration.ts';
import { storagePostgresModels } from './models/storage.ts';
import { formsPostgresModels } from './models/forms.ts';
import { recordTypesPostgresModels } from './models/recordTypes.ts';
import { workflowsPostgresModels } from './models/workflows.ts';
import { dashboardsPostgresModels } from './models/dashboards.ts';
import { queriesPostgresModels } from './models/queries.ts';
import { workspacesPostgresModels } from './models/workspaces.ts';
import { configurationPostgresModels } from './models/configuration.ts';
import { translationsPostgresModels } from './models/translations.ts';
import { progressPostgresModels } from './models/progress.ts';
import { recordSchemaPostgresModels } from './models/recordSchema.ts';
import { auditPostgresModels } from './models/audit.ts';
import { identityPostgresModels } from './models/identity.ts';
import { vocabularyPostgresModels } from './models/vocabulary.ts';
import { figsharePostgresModels } from './models/figshare.ts';
import { harvestPostgresModels } from './models/harvest.ts';
import { siemPostgresModels } from './models/siem.ts';

export const contract = defineContract({
  namespaces: ['redbox'],
  models: {
    CacheEntry: cachePostgresModels.CacheEntry,
    Migration: migrationPostgresModels.Migration,
    Record: storagePostgresModels.Record,
    DeletedRecord: storagePostgresModels.DeletedRecord,
    RecordIdentity: storagePostgresModels.RecordIdentity,
    ThemeConfig: brandingPostgresModels.ThemeConfig,
    Form: formsPostgresModels.Form,
    RecordType: recordTypesPostgresModels.RecordType,
    WorkflowStep: workflowsPostgresModels.WorkflowStep,
    DashboardType: dashboardsPostgresModels.DashboardType,
    RBReport: queriesPostgresModels.RBReport,
    NamedQuery: queriesPostgresModels.NamedQuery,
    WorkspaceType: workspacesPostgresModels.WorkspaceType,
    AppConfig: configurationPostgresModels.AppConfig,
    DashboardConfiguration: dashboardsPostgresModels.DashboardConfiguration,
    I18nBundle: translationsPostgresModels.I18nBundle,
    I18nTranslation: translationsPostgresModels.I18nTranslation,
    AppConfigSecretLease: configurationPostgresModels.AppConfigSecretLease,
    Counter: storagePostgresModels.Counter,
    AsynchProgress: progressPostgresModels.AsynchProgress,
    WorkspaceAsync: workspacesPostgresModels.WorkspaceAsync,
    RecordSchemaArtifact: recordSchemaPostgresModels.RecordSchemaArtifact,
    RecordSchemaReference: recordSchemaPostgresModels.RecordSchemaReference,
    RecordAudit: auditPostgresModels.RecordAudit,
    IntegrationAudit: auditPostgresModels.IntegrationAudit,
    ...brandingModels,
    User: identityPostgresModels.User,
    Role: identityPostgresModels.Role,
    UserLink: identityPostgresModels.UserLink,
    UserAudit: identityPostgresModels.UserAudit,
    PathRule: identityPostgresModels.PathRule,
    WorkspaceApp: workspacesPostgresModels.WorkspaceApp,
    RoleMembership: identityPostgresModels.RoleMembership,
    AttachmentMetadata: storagePostgresModels.AttachmentMetadata,
    AttachmentAccessAudit: storagePostgresModels.AttachmentAccessAudit,
    Vocabulary: vocabularyPostgresModels.Vocabulary,
    VocabularyEntry: vocabularyPostgresModels.VocabularyEntry,
    FigshareVocabularySource: figsharePostgresModels.FigshareVocabularySource,
    FigshareVocabularyCategory: figsharePostgresModels.FigshareVocabularyCategory,
    FigshareVocabularyCrosswalk: figsharePostgresModels.FigshareVocabularyCrosswalk,
    FigshareVocabularyCrosswalkMapping: figsharePostgresModels.FigshareVocabularyCrosswalkMapping,
    FigshareVocabularySyncRun: figsharePostgresModels.FigshareVocabularySyncRun,
    HarvestRun: harvestPostgresModels.HarvestRun,
    HarvestRunChunk: harvestPostgresModels.HarvestRunChunk,
    HarvestRecordEvent: harvestPostgresModels.HarvestRecordEvent,
    SecurityEvent: siemPostgresModels.SecurityEvent,
    SiemDeliveryAttempt: siemPostgresModels.SiemDeliveryAttempt,
    FigshareSync: figsharePostgresModels.FigshareSync,
  },
});
