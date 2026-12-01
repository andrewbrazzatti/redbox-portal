import { combineHttpInputs } from '../../http/bindingInputs.js';
import { bindControllerFactory } from '../../http/controllers.js';
import { combineBrowserInput, type BrowserPageBinding } from '../../pages/http/browserBinding.js';
import type { FormVocabularyInput } from '../../forms/http/vocabularyActions.js';
import {
  apiUserManagementController,
  adminIdentityController,
  userIdentityController,
  type ApiUserManagementControllerInput,
} from './administrationControllers.js';
import { adminIdentityBrowserController, userBrowserController } from './browserControllers.js';
import { userController, type UserControllerInput } from './userController.js';

export function bindIdentityAdministrationControllers(
  input: ApiUserManagementControllerInput,
  browser?: BrowserPageBinding
) {
  return [
    bindControllerFactory(apiUserManagementController, input),
    browser
      ? bindControllerFactory(adminIdentityBrowserController, combineBrowserInput(input, browser))
      : bindControllerFactory(adminIdentityController, input),
    bindControllerFactory(userIdentityController, input),
  ];
}

export function bindUserController(
  users: ApiUserManagementControllerInput,
  lookups: FormVocabularyInput,
  browser?: BrowserPageBinding
) {
  const input: UserControllerInput = combineHttpInputs(users, lookups);
  return browser
    ? bindControllerFactory(userBrowserController, combineBrowserInput(input, browser))
    : bindControllerFactory(userController, input);
}
