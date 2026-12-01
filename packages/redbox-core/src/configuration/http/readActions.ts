import { BrandingModel } from '../../model/storage/BrandingModel.js';
import type { ValidatedApiRouteRequest } from '../../api-routes/validation.js';
import {
  referenceData,
  referenceErrors,
  jsonResult,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import { type ConfigurationReadInput } from './readInput.js';

export async function getAppConfig(
  input: Pick<ConfigurationReadInput, 'appConfigs'>,
  req: ReferenceRequest,
  validated: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { brand: snapshot } = req.context;
  const brand = Object.assign(new BrandingModel(), snapshot);
  const { params } = validated;
  const key = String(params.appConfigId);
  const value = await input.appConfigs.getAppConfigByBrandAndKey(brand.id, key);
  const overridden = await input.appConfigs.hasConfigOverride(brand.id, key);
  return referenceData(req, value, { 'X-ReDBox-Config-Source': overridden ? 'override' : 'default' });
}
export async function getAppConfigForm(
  input: Pick<ConfigurationReadInput, 'appConfigs'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const id = req.params.appConfigId;
  if (typeof id !== 'string' || !id.trim()) return referenceErrors(req, 400, [{ detail: 'appConfigId is required' }]);
  return jsonResult(await input.appConfigs.getAppConfigForm(brand, id));
}
