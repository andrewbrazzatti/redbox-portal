import { BrandingModel } from '../../model/storage/BrandingModel.js';
import {
  referenceValue as singleHttpResult,
  referenceScalar,
  referenceData,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import { type MetadataReadInput } from '../../records/http/referenceInput.js';

export async function get(
  input: Pick<MetadataReadInput, 'workspaceTypes'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  let result: unknown;
  try {
    result = { status: true, workspaceTypes: await singleHttpResult(input.workspaceTypes.get(brand)) };
  } catch {
    result = 'Cannot get workspace types';
  }
  return referenceData(req, result);
}
export async function getOne(
  input: Pick<MetadataReadInput, 'workspaceTypes'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  let result: unknown;
  try {
    result = {
      status: true,
      workspaceType: await singleHttpResult(input.workspaceTypes.getOne(brand, scalar('name'))),
    };
  } catch {
    result = 'Cannot get workspace types';
  }
  return referenceData(req, result);
}
