import { BrandingModel } from '../../model/storage/BrandingModel.js';
import { apiNoCacheHeaders } from '../../http/apiResponses.js';
import {
  referenceScalar,
  jsonResult,
  MetadataParameterError,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import { type MetadataReadInput } from '../../records/http/referenceInput.js';

export async function getNamespace(
  input: Pick<MetadataReadInput, 'translations'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const chronicle = req.observe ? { addInfo: req.observe } : undefined;
  chronicle?.addInfo({ translationLng: scalar('lng'), translationNamespace: scalar('ns', 'translation') });
  const data = await input.translations.getNamespace(brand, scalar('lng'), scalar('ns', 'translation'), observation => {
    if (observation.kind === 'resolved')
      chronicle?.addInfo({ translationRemoveMetaSuccess: observation.metadataRemoved });
  });
  return data === null ? jsonResult({ message: 'Namespace not found' }, 404) : jsonResult(data, 200, apiNoCacheHeaders);
}
export async function getLanguages(
  input: Pick<MetadataReadInput, 'translations'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  return jsonResult(await input.translations.listLanguages(brand), 200, apiNoCacheHeaders);
}
export async function listEntriesApp(
  input: Pick<MetadataReadInput, 'translations'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const { locale, namespace, keyPrefix } = req.query;
  for (const [name, value] of Object.entries({ locale, namespace, keyPrefix }))
    if (value !== undefined && (typeof value !== 'string' || [...value].some(c => c.charCodeAt(0) < 32)))
      throw new MetadataParameterError('Invalid ' + name);
  return jsonResult(
    await input.translations.listEntries(
      brand,
      // The legacy list endpoint permits an omitted locale (all locales).
      locale as string,
      (namespace as string) || 'translation',
      keyPrefix as string | undefined
    ),
    200,
    apiNoCacheHeaders
  );
}
export async function getBundleApp(
  input: Pick<MetadataReadInput, 'translations'>,
  req: ReferenceRequest
): Promise<ReferenceResult> {
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string, fallback = '') => referenceScalar(req, name, fallback);
  const bundle = await input.translations.getBundle(brand, scalar('locale'), scalar('namespace', 'translation'));
  return !bundle ? jsonResult({ message: 'Bundle not found' }, 404) : jsonResult(bundle, 200, apiNoCacheHeaders);
}
