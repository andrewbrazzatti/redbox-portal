import type { RecordTypes } from '../../recordTypes/index.js';
import type { Services as WorkflowServices } from '../../workflows/WorkflowSteps.js';
import type { Services as WorkspaceServices } from '../../workspaces/WorkspaceTypes.js';
import type { Services as DashboardServices } from '../../dashboards/DashboardTypes.js';
import { Services as DashboardConfiguration } from '../../dashboards/DashboardConfig.js';
import type { I18nEntries } from '../../translations/I18nEntries.js';

export interface MetadataReadInput {
  readonly recordTypes: Pick<RecordTypes, 'get' | 'getAll'>;
  readonly workflowSteps: Pick<WorkflowServices.WorkflowSteps, 'getAllForRecordType'>;
  readonly workspaceTypes: Pick<WorkspaceServices.WorkspaceTypes, 'get' | 'getOne'>;
  readonly dashboardTypes: Pick<
    DashboardServices.DashboardTypes,
    'get' | 'getAll' | 'getDashboardTableConfig' | 'getDashboardView'
  >;
  readonly dashboardConfig: Pick<
    DashboardConfiguration.DashboardConfig,
    | 'getDashboardContext'
    | 'getRuntimeSettings'
    | 'getTargetCatalogue'
    | 'getTargetSettings'
    | 'getFieldCatalogue'
    | 'preflightLegacyMigration'
  >;
  readonly translations: Pick<I18nEntries, 'getNamespace' | 'listLanguages' | 'listEntries' | 'getBundle'>;
}
