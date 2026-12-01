import type { AppConfigs } from '../../../configuration/AppConfigs.js';
import type { Services as Forwarding } from '../../SiemForwarding.js';
import { assertTestDestinationAllowed, resolveMaskedTestDestinationSecrets } from '../../SiemDestinationTests.js';
import { sanitizeSiemTestResponse } from '../SiemConfigSecrets.js';
import {
  normalizeSiemConfiguration,
  normalizeSiemDestination,
  normalizeSiemRedaction,
  SiemConfigurationError,
} from '../../../configmodels/SiemConfiguration.js';
import { BrandingModel } from '../../../model/storage/BrandingModel.js';
import { referenceData, referenceErrors, type ReferenceRequest } from '../../../http/actions/reference.js';
import {
  type AdministrationAuditInput,
  type Contract,
  administer,
} from '../../../http/actions/administrationRequest.js';

export interface SiemWritesInput extends AdministrationAuditInput {
  readonly forwarding: Pick<Forwarding.SiemForwardingService, 'testDestination'>;
  readonly settings: Pick<
    AppConfigs,
    'createOrUpdateConfig' | 'getAppConfigByBrandAndKey' | 'getAppConfigurationForBrand'
  >;
}
export function siemWriteFailure(
  input: Pick<SiemWritesInput, 'log'>,
  request: ReferenceRequest,
  error: unknown,
  test = false
) {
  input.log.error('SIEM administration request failed');
  const status = test || error instanceof SiemConfigurationError ? 400 : 500;
  return referenceErrors(request, status, [
    {
      detail:
        status === 500
          ? 'Internal server error'
          : error instanceof SiemConfigurationError
            ? error.message
            : 'SIEM operation failed. Review configuration and delivery state before retrying.',
    },
  ]);
}
export function saveConfig(input: SiemWritesInput, request: ReferenceRequest, contract: Contract) {
  return administer(request, contract, false, async valid => {
    const { brand, actor } = request.context;
    await input.settings.createOrUpdateConfig(Object.assign(new BrandingModel(), brand), 'siem', {
      ...normalizeSiemConfiguration(valid.body),
    });
    const result = normalizeSiemConfiguration((await input.settings.getAppConfigByBrandAndKey(brand.id, 'siem')) ?? {});
    await input.audit(actor!, 'siem-config', { brandId: brand.id });
    return referenceData(request, result);
  });
}
export function testDestination(input: SiemWritesInput, request: ReferenceRequest, contract: Contract) {
  return administer(request, contract, false, async valid => {
    const { brand, actor } = request.context,
      body = valid.body as Record<string, unknown>;
    const configuration = normalizeSiemConfiguration(
      (await input.settings.getAppConfigByBrandAndKey(brand.id, 'siem')) ?? {}
    );
    const destination = normalizeSiemDestination(body.destination);
    assertTestDestinationAllowed(destination, configuration);
    const resolved = resolveMaskedTestDestinationSecrets(
      { destination, redaction: normalizeSiemRedaction(body.redaction ?? {}) },
      normalizeSiemConfiguration(
        Reflect.get(input.settings.getAppConfigurationForBrand(brand.name ?? ''), 'siem') ?? {}
      )
    );
    const result = sanitizeSiemTestResponse(await input.forwarding.testDestination(resolved), resolved.destination);
    await input.audit(actor!, 'siem-test', { brandId: brand.id });
    return referenceData(request, result);
  });
}
