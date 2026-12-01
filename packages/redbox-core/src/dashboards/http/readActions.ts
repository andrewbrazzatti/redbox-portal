import { Services as DashboardConfiguration } from '../DashboardConfig.js';
import { DashboardTypeResponseModel } from '../../model/DashboardTypeResponseModel.js';
import { DashboardViewResponseModel } from '../../model/DashboardViewResponseModel.js';
import { BrandingModel } from '../../model/storage/BrandingModel.js';
import {
  referenceValue as singleHttpResult,
  referenceScalar,
  referenceData,
  referenceErrors,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import { type MetadataReadInput } from '../../records/http/referenceInput.js';

function dashboardOptions(req: ReferenceRequest): DashboardConfiguration.DashboardCallerOptions {
  const { actor, portal } = req.context;
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  return actor
    ? {
        caller: {
          brand,
          user: {
            ...actor,
            type: actor.type ?? '',
            name: actor.name ?? '',
            email: actor.email ?? '',
            roles: actor.roles.map(role => ({ ...role, name: role.name ?? '' })),
          },
        },
        portal,
      }
    : {};
}
export async function dashboardTypeResponse(
  input: Pick<MetadataReadInput, 'dashboardTypes' | 'dashboardConfig'>,
  brand: BrandingModel,
  name: string
) {
  const type = await singleHttpResult(input.dashboardTypes.get(brand, name));
  return new DashboardTypeResponseModel({
    name,
    description: type?.description,
    formatRules: { ...(await input.dashboardConfig.getDashboardContext(brand, name)) },
    searchable: type?.searchable,
    system: type?.system,
  });
}
export function retiredDashboardOperation(): never {
  throw new DashboardConfiguration.DashboardConfigError(
    'legacy-operation-retired',
    'This dashboard configuration operation has been retired. Dashboard profiles, defaults and overrides were replaced by independent settings for each workflow stage and dashboard-view step. Use GET /api/dashboard-config/targets, GET|PUT /api/dashboard-config/workflows/:recordType/:stage, GET|PUT /api/dashboard-config/views/:view/:step and the /api/dashboard-config/copy operations.',
    { replacement: '/api/dashboard-config/targets' }
  );
}
export async function getAllDashboardTypes(
  input: Pick<MetadataReadInput, 'dashboardConfig' | 'dashboardTypes'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const types = await singleHttpResult(input.dashboardTypes.getAll(brand));
  const models = [];
  for (const type of types) models.push(await dashboardTypeResponse(input, brand, type.name));
  const result = { dashboardTypes: models };
  return referenceData(req, result);
}
export async function getDashboardType(
  input: Pick<MetadataReadInput, 'dashboardConfig' | 'dashboardTypes'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const result = await dashboardTypeResponse(input, brand, scalar('dashboardType'));
  return referenceData(req, result);
}
export async function getDashboardWorkflowSettings(
  input: Pick<MetadataReadInput, 'dashboardConfig'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const result = await input.dashboardConfig.getRuntimeSettings(brand, 'workflow', scalar('recordType'));
  return referenceData(req, result);
}
export async function getDashboardViewSettings(
  input: Pick<MetadataReadInput, 'dashboardConfig' | 'dashboardTypes'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const view = input.dashboardTypes.getDashboardView(scalar('dashboardView'));
  if (
    !view?.name ||
    !view.titleLabelKey ||
    !view.dashboardType ||
    !view.sourceRecordType ||
    !view.steps?.length ||
    view.steps.some(
      step => !step.name || !step.sourceRecordType || !['allForRecordType', 'workflowStage'].includes(step.fetchMode)
    )
  ) {
    return referenceErrors(req, 404, [{ detail: 'Dashboard view provided is not valid' }]);
  }
  const result = await input.dashboardConfig.getRuntimeSettings(brand, 'view', scalar('dashboardView'));
  return referenceData(req, result);
}
export async function getDashboardView(
  input: Pick<MetadataReadInput, 'dashboardTypes'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const _brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const view = input.dashboardTypes.getDashboardView(scalar('dashboardView'));
  if (
    !view?.name ||
    !view.titleLabelKey ||
    !view.dashboardType ||
    !view.sourceRecordType ||
    !view.steps?.length ||
    view.steps.some(
      step => !step.name || !step.sourceRecordType || !['allForRecordType', 'workflowStage'].includes(step.fetchMode)
    )
  ) {
    return referenceErrors(req, 404, [{ detail: 'Dashboard view provided is not valid' }]);
  }
  const result = new DashboardViewResponseModel(view);
  return referenceData(req, result);
}
export async function listTargets(
  input: Pick<MetadataReadInput, 'dashboardConfig'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const catalogue = await input.dashboardConfig.getTargetCatalogue(brand);
  const result = { targets: catalogue.targets, catalogueFingerprint: catalogue.fingerprint };
  return referenceData(req, result);
}
export async function getWorkflowTarget(
  input: Pick<MetadataReadInput, 'dashboardConfig'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const result = await input.dashboardConfig.getTargetSettings(brand, {
    kind: 'workflow',
    recordType: scalar('recordType'),
    stage: scalar('stage'),
  });
  return referenceData(req, result);
}
export async function getViewTarget(
  input: Pick<MetadataReadInput, 'dashboardConfig'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const result = await input.dashboardConfig.getTargetSettings(brand, {
    kind: 'view',
    view: scalar('view'),
    step: scalar('step'),
  });
  return referenceData(req, result);
}
export async function getWorkflowFields(
  input: Pick<MetadataReadInput, 'dashboardConfig'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const result = await input.dashboardConfig.getFieldCatalogue(
    brand,
    { kind: 'workflow', recordType: scalar('recordType'), stage: scalar('stage') },
    dashboardOptions(req)
  );
  return referenceData(req, result);
}
export async function getViewFields(
  input: Pick<MetadataReadInput, 'dashboardConfig'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const result = await input.dashboardConfig.getFieldCatalogue(
    brand,
    { kind: 'view', view: scalar('view'), step: scalar('step') },
    dashboardOptions(req)
  );
  return referenceData(req, result);
}
export async function migrationPreflight(
  input: Pick<MetadataReadInput, 'dashboardConfig'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const result = { reports: await input.dashboardConfig.preflightLegacyMigration(brand) };
  return referenceData(req, result);
}
export async function retiredOperation(_input: object, _req: ReferenceRequest): Promise<ReferenceResult> {
  retiredDashboardOperation();
}
