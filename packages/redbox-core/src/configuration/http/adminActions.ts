import type { AppConfigs } from '../AppConfigs.js';
import { BrandingModel } from '../../model/storage/BrandingModel.js';
import { referenceData, referenceErrors, type ReferenceRequest } from '../../http/actions/reference.js';
import { type AdministrationAuditInput, type Contract, administer } from '../../http/actions/administrationRequest.js';

export interface AdminOperationsInput extends AdministrationAuditInput {
  readonly settings: Pick<AppConfigs, 'createOrUpdateConfig' | 'getMaskedAppConfigurationForBrand'>;
  reloadTranslations(): Promise<unknown>;
  invalidateAssets(): void;
}
export function adminOperationFailure(
  input: Pick<AdminOperationsInput, 'log'>,
  request: ReferenceRequest,
  error: unknown
) {
  input.log.error('Administration operation failed');
  const status = error && typeof error === 'object' && Reflect.get(error, 'status') === 410 ? 410 : 500;
  return referenceErrors(request, status, [
    { detail: 'Administration operation failed. Review current state before retrying.' },
  ]);
}
export function getAppConfig(input: AdminOperationsInput, request: ReferenceRequest, contract: Contract) {
  return administer(request, contract, true, async valid =>
    referenceData(
      request,
      input.settings.getMaskedAppConfigurationForBrand(
        request.context.brand.name ?? '',
        valid.params.configKey as string | undefined
      )
    )
  );
}
export function refreshCachedResources(input: AdminOperationsInput, request: ReferenceRequest, contract: Contract) {
  return administer(request, contract, true, async () => {
    await input.reloadTranslations();
    input.invalidateAssets();
    await input.audit(request.context.actor!, 'refresh-cached-resources', { brandId: request.context.brand.id });
    return referenceData(request, { message: 'Request processed successfully', details: '' });
  });
}
export function setAppConfig(input: AdminOperationsInput, request: ReferenceRequest, contract: Contract) {
  return administer(request, contract, true, async valid => {
    const key = valid.params.configKey as string;
    await input.settings.createOrUpdateConfig(
      Object.assign(new BrandingModel(), request.context.brand),
      key,
      valid.body as Record<string, unknown>
    );
    await input.audit(request.context.actor!, 'set-app-config', {
      brandId: request.context.brand.id,
      ...(key ? { configKey: key } : {}),
    });
    return referenceData(request, { message: 'App configuration updated successfully', details: '' });
  });
}
