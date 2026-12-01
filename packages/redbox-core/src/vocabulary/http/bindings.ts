import { combineHttpInputs } from '../../http/bindingInputs.js';
import { bindControllerFactory } from '../../http/controllers.js';
import { combineBrowserInput, type BrowserPageBinding } from '../../pages/http/browserBinding.js';
import { apiVocabularyController, vocabularyController } from './controllers.js';
import { vocabularyBrowserController } from './browserController.js';
import type { VocabularyAdministrationInput } from './administrationActions.js';
import type { VocabularyIntegrationInput } from './integrationActions.js';

export function bindVocabularyControllers(
  vocabulary: VocabularyAdministrationInput,
  rva: VocabularyIntegrationInput,
  browser?: BrowserPageBinding
) {
  const input = combineHttpInputs(vocabulary, rva);
  return [
    bindControllerFactory(apiVocabularyController, input),
    browser
      ? bindControllerFactory(vocabularyBrowserController, combineBrowserInput(input, browser))
      : bindControllerFactory(vocabularyController, input),
  ];
}
