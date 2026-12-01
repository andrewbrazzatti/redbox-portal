import { combineHttpInputs } from '../../http/bindingInputs.js';
import { bindControllerFactory } from '../../http/controllers.js';
import { combineBrowserInput, type BrowserPageBinding } from '../../pages/http/browserBinding.js';
import type { ConfigurationWriteInput } from '../../http/actions/configurationWriteRequest.js';
import { appConfigController, appConfigFormController, type AppConfigControllerInput } from './readControllers.js';
import { apiAppConfigMutationController, appConfigMutationController } from './mutationControllers.js';
import { appConfigMutationBrowserController } from './browserController.js';

export function bindAppConfigReadControllers(reads: AppConfigControllerInput) {
  const input: AppConfigControllerInput = {
    get appConfigs() {
      return reads.appConfigs;
    },
  };
  return [bindControllerFactory(appConfigController, input), bindControllerFactory(appConfigFormController, input)];
}

export function bindAppConfigMutationControllers(
  reads: AppConfigControllerInput,
  writes: Pick<ConfigurationWriteInput, 'appConfigs'>,
  browser?: BrowserPageBinding
) {
  const input = combineHttpInputs(reads, writes);
  return [
    bindControllerFactory(apiAppConfigMutationController, input),
    browser
      ? bindControllerFactory(appConfigMutationBrowserController, combineBrowserInput(input, browser))
      : bindControllerFactory(appConfigMutationController, input),
  ];
}
