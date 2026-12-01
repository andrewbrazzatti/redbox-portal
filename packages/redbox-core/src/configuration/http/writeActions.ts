import { type ReferenceRequest } from '../../http/actions/reference.js';
import { type ConfigurationWriteInput, type Contract, write } from '../../http/actions/configurationWriteRequest.js';

export function saveAppConfig(
  input: Pick<ConfigurationWriteInput, 'appConfigs'>,
  req: ReferenceRequest,
  contract: Contract,
  browser = false
) {
  return write(req, contract, 'saveAppConfig', browser, false, async ({ brand, scalar, body }) => {
    const saved = await input.appConfigs.createOrUpdateConfig(brand, scalar('appConfigId'), body);
    return browser ? saved : body;
  });
}
export function resetAppConfig(
  input: Pick<ConfigurationWriteInput, 'appConfigs'>,
  req: ReferenceRequest,
  contract: Contract
) {
  return write(
    req,
    contract,
    'resetAppConfig',
    false,
    false,
    ({ brand, scalar }) => input.appConfigs.resetConfigOverride(brand, scalar('appConfigId')),
    { 'X-ReDBox-Config-Source': 'default' }
  );
}
