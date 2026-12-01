import {
  referenceData,
  referenceErrors,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import {
  type ConfigurationWriteInput,
  type Contract,
  write,
  ConfigurationInputError,
  prepare,
  object,
} from '../../http/actions/configurationWriteRequest.js';

export function setEntry(
  input: Pick<ConfigurationWriteInput, 'translations' | 'reloadTranslations'>,
  req: ReferenceRequest,
  contract: Contract,
  browser = false
) {
  return write(req, contract, browser ? 'setEntryApp' : 'setEntry', browser, false, ({ brand, scalar, body }) => {
    if (
      typeof body.value !== 'string' ||
      ['category', 'description'].some(key => body[key] !== undefined && typeof body[key] !== 'string')
    )
      throw new ConfigurationInputError('Invalid translation entry');
    return input.translations.setEntry(brand, scalar('locale'), scalar('namespace'), scalar('key'), body.value, {
      category: body.category as string | undefined,
      description: body.description as string | undefined,
      contentFormat: body.contentFormat,
    });
  });
}
export async function deleteEntry(
  input: Pick<ConfigurationWriteInput, 'translations' | 'reloadTranslations'>,
  req: ReferenceRequest,
  contract: Contract
): Promise<ReferenceResult> {
  const facts = prepare(req, contract, 'deleteEntry');
  if ('refusal' in facts) return facts.refusal;
  const { brand, scalar } = facts;
  if (!(await input.translations.deleteEntry(brand, scalar('locale'), scalar('namespace'), scalar('key'))))
    return referenceErrors(req, 404, [{ title: 'Entry not found' }]);
  await input.reloadTranslations(brand.id).catch(() => {});
  return referenceData(req, { message: 'Deleted', details: '' });
}
export function setBundle(
  input: Pick<ConfigurationWriteInput, 'translations' | 'reloadTranslations'>,
  req: ReferenceRequest,
  contract: Contract,
  browser = false
) {
  return write(
    req,
    contract,
    browser ? 'setBundleApp' : 'setBundle',
    browser,
    false,
    ({ brand, scalar, body, query }) => {
      if (body.displayName !== undefined && typeof body.displayName !== 'string')
        throw new ConfigurationInputError('Invalid displayName');
      return input.translations.setBundle(
        brand,
        scalar('locale'),
        scalar('namespace'),
        object(body.data || body),
        browser ? (body.displayName as string | undefined) : undefined,
        browser
          ? undefined
          : {
              splitToEntries:
                body.splitToEntries != null ? body.splitToEntries === true : query.splitToEntries !== false,
              overwriteEntries:
                body.overwriteEntries != null ? body.overwriteEntries === true : query.overwriteEntries !== false,
            }
      );
    }
  );
}
export function updateBundleEnabled(
  input: Pick<ConfigurationWriteInput, 'translations' | 'reloadTranslations'>,
  req: ReferenceRequest,
  contract: Contract
) {
  return write(req, contract, 'updateBundleEnabled', true, false, async ({ brand, scalar, body, query }) => {
    if (body.enabled !== undefined && ![true, false, 'true', 'false'].includes(body.enabled as boolean | string))
      throw new ConfigurationInputError('Invalid enabled');
    if (query.enabled !== undefined && query.enabled !== 'true' && query.enabled !== 'false')
      throw new ConfigurationInputError('Invalid enabled');
    const result = await input.translations.updateBundleEnabled(
      brand,
      scalar('locale'),
      scalar('namespace'),
      query.enabled === 'true' || body.enabled === true || body.enabled === 'true'
    );
    await input.reloadTranslations(brand.id).catch(() => {});
    return result;
  });
}
