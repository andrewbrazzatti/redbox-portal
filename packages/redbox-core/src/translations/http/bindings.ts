import { combineHttpInputs } from '../../http/bindingInputs.js';
import { bindControllerFactory } from '../../http/controllers.js';
import type { ConfigurationWriteInput } from '../../http/actions/configurationWriteRequest.js';
import type { BrowserTranslationControllerInput, TranslationControllerInput } from './readControllers.js';
import { apiTranslationMutationController, translationMutationController } from './mutationControllers.js';

export function bindTranslationMutationControllers(
  apiReads: TranslationControllerInput,
  browserReads: BrowserTranslationControllerInput,
  writes: Pick<ConfigurationWriteInput, 'translations' | 'reloadTranslations'>
) {
  return [
    bindControllerFactory(apiTranslationMutationController, combineHttpInputs(apiReads, writes)),
    bindControllerFactory(translationMutationController, combineHttpInputs(browserReads, writes)),
  ];
}
