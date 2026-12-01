import { defineContract } from '@prisma/orm-mongo/contract-builder';
import { brandingConfigModel, brandingMongoModels } from '../branding/mongoModels.ts';
import { storageMongoModels } from '../storage/mongoModels.ts';
import { identityMongoModels } from '../identity/mongoModels.ts';
import { workspacesMongoModels } from '../workspaces/mongoModels.ts';
import { vocabularyMongoModels } from '../vocabulary/mongoModels.ts';
import { figshareMongoModels } from '../figshare/mongoModels.ts';
import { siemMongoModels } from '../siem/mongoModels.ts';
import { harvestMongoModels } from '../harvest/mongoModels.ts';
import { progressMongoModels } from '../progress/mongoModels.ts';
import { migrationMongoModels } from '../migration/mongoModels.ts';
import { formsMongoModels } from '../forms/mongoModels.ts';
import { recordTypesMongoModels } from '../recordTypes/mongoModels.ts';
import { workflowsMongoModels } from '../workflows/mongoModels.ts';
import { dashboardsMongoModels } from '../dashboards/mongoModels.ts';
import { queriesMongoModels } from '../queries/mongoModels.ts';
import { configurationMongoModels } from '../configuration/mongoModels.ts';
import { translationsMongoModels } from '../translations/mongoModels.ts';
import { cacheMongoModels } from '../cache/mongoModels.ts';

export const contract = defineContract({
  models: {
    Counter: storageMongoModels.Counter,
    User: identityMongoModels.User,
    Role: identityMongoModels.Role,
    UserLink: identityMongoModels.UserLink,
    UserAudit: identityMongoModels.UserAudit,
    PathRule: identityMongoModels.PathRule,
    WorkspaceApp: workspacesMongoModels.WorkspaceApp,
    RoleMembership: identityMongoModels.RoleMembership,
    AttachmentMetadata: storageMongoModels.AttachmentMetadata,
    AttachmentAccessAudit: storageMongoModels.AttachmentAccessAudit,
    BrandingConfig: brandingConfigModel,
    Vocabulary: vocabularyMongoModels.Vocabulary,
    VocabularyEntry: vocabularyMongoModels.VocabularyEntry,
    FigshareVocabularySource: figshareMongoModels.FigshareVocabularySource,
    FigshareVocabularyCategory: figshareMongoModels.FigshareVocabularyCategory,
    FigshareVocabularyCrosswalk: figshareMongoModels.FigshareVocabularyCrosswalk,
    FigshareVocabularyCrosswalkMapping: figshareMongoModels.FigshareVocabularyCrosswalkMapping,
    FigshareVocabularySyncRun: figshareMongoModels.FigshareVocabularySyncRun,
    FigshareSync: figshareMongoModels.FigshareSync,
    SecurityEvent: siemMongoModels.SecurityEvent,
    SiemDeliveryAttempt: siemMongoModels.SiemDeliveryAttempt,
    HarvestRun: harvestMongoModels.HarvestRun,
    HarvestRunChunk: harvestMongoModels.HarvestRunChunk,
    HarvestRecordEvent: harvestMongoModels.HarvestRecordEvent,
    AsynchProgress: progressMongoModels.AsynchProgress,
    WorkspaceAsync: workspacesMongoModels.WorkspaceAsync,
    Migration: migrationMongoModels.Migration,
    ThemeConfig: brandingMongoModels.ThemeConfig,
    Form: formsMongoModels.Form,
    RecordType: recordTypesMongoModels.RecordType,
    WorkflowStep: workflowsMongoModels.WorkflowStep,
    DashboardType: dashboardsMongoModels.DashboardType,
    RBReport: queriesMongoModels.RBReport,
    NamedQuery: queriesMongoModels.NamedQuery,
    WorkspaceType: workspacesMongoModels.WorkspaceType,
    AppConfig: configurationMongoModels.AppConfig,
    DashboardConfiguration: dashboardsMongoModels.DashboardConfiguration,
    I18nBundle: translationsMongoModels.I18nBundle,
    I18nTranslation: translationsMongoModels.I18nTranslation,
    AppConfigSecretLease: configurationMongoModels.AppConfigSecretLease,
    CacheEntry: cacheMongoModels.CacheEntry,
  },
});
