import _ from 'lodash';
import { RecordTypeResponseModel } from '../../model/RecordTypeResponseModel.js';
import { BrandingModel } from '../../model/storage/BrandingModel.js';
import type { RecordTypeModel } from '../../model/storage/RecordTypeModel.js';
import { normalizeRecordRelations } from '../../config/recordtype.config.js';
import {
  referenceValue as singleHttpResult,
  referenceScalar,
  referenceData,
  referenceErrors,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import { type MetadataReadInput } from '../../records/http/referenceInput.js';

function recordTypeResponse(
  type:
    | (RecordTypeModel & {
        name?: string;
        id?: string;
      })
    | null
): RecordTypeResponseModel {
  return new RecordTypeResponseModel(
    type?.name,
    type?.packageType,
    type?.searchFilters ?? [],
    type?.searchable,
    normalizeRecordRelations(type?.name ?? type?.id ?? '', type?.relatedTo),
    type?.concurrentModification
  );
}
export async function getType(
  input: Pick<MetadataReadInput, 'recordTypes'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const result = recordTypeResponse(await singleHttpResult(input.recordTypes.get(brand, scalar('recordType'))));
  return referenceData(req, result);
}
export async function getAllTypes(
  input: Pick<MetadataReadInput, 'recordTypes'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const result = (await singleHttpResult(input.recordTypes.getAll(brand))).map(recordTypeResponse);
  return referenceData(req, result);
}
export async function getWorkflowSteps(
  input: Pick<MetadataReadInput, 'dashboardTypes' | 'recordTypes' | 'workflowSteps'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const name = scalar('recordType');
  const type = await singleHttpResult(input.recordTypes.get(brand, name));
  if (!type) {
    return referenceErrors(req, 400, [{ detail: 'Record Type provided is not valid' }]);
  }
  const steps = _.cloneDeep(await singleHttpResult(input.workflowSteps.getAllForRecordType(type)));
  for (const step of steps) {
    const stage = String(_.get(step, 'config.workflow.stage', step.name));
    const table = await input.dashboardTypes.getDashboardTableConfig(brand, name, stage);
    if (table != null) _.set(step, 'config.dashboard.table', table);
  }
  const result = steps;
  return referenceData(req, result);
}
