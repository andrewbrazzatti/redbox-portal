import { BrandingModel } from '../../model/storage/BrandingModel.js';
import type { ValidatedApiRouteRequest } from '../../api-routes/validation.js';
import {
  referenceData,
  referenceErrors,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import { type ConfigurationReadInput } from '../../configuration/http/readInput.js';

export async function listEntries(
  input: Pick<ConfigurationReadInput, 'translations'>,
  req: ReferenceRequest,
  validated: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { brand: snapshot } = req.context;
  const brand = Object.assign(new BrandingModel(), snapshot);
  const { query } = validated;
  return referenceData(
    req,
    await input.translations.listEntries(
      brand,
      query.locale as string,
      (query.namespace as string) || 'translation',
      query.keyPrefix as string | undefined
    )
  );
}
export async function getEntry(
  input: Pick<ConfigurationReadInput, 'translations'>,
  req: ReferenceRequest,
  validated: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { brand: snapshot } = req.context;
  const brand = Object.assign(new BrandingModel(), snapshot);
  const { params } = validated;
  const value = await input.translations.getEntry(
    brand,
    String(params.locale),
    String(params.namespace) || 'translation',
    String(params.key)
  );
  if (!value) return referenceErrors(req, 404, [{ title: 'Entry not found' }]);
  else return referenceData(req, value);
}
export async function getBundle(
  input: Pick<ConfigurationReadInput, 'translations'>,
  req: ReferenceRequest,
  validated: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { brand: snapshot } = req.context;
  const brand = Object.assign(new BrandingModel(), snapshot);
  const { params } = validated;
  const value = await input.translations.getBundle(
    brand,
    String(params.locale),
    String(params.namespace) || 'translation'
  );
  if (!value) return referenceErrors(req, 404, [{ title: 'Bundle not found' }]);
  else return referenceData(req, value);
}
