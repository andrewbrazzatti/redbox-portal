import { combineHttpInputs } from '../../http/bindingInputs.js';
import { bindControllerFactory } from '../../http/controllers.js';
import { combineBrowserInput, type BrowserPageBinding } from '../../pages/http/browserBinding.js';
import type { IntegrationOperationsInput } from '../../http/actions/integrationRequest.js';
import { apiNamedQueryReadController } from './namedQueryReadController.js';
import {
  apiReportReadController,
  reportReadController,
  type ApiReportReadControllerInput,
} from './reportReadControllers.js';
import { apiNamedQueryMutationController } from './namedQueryWriteController.js';
import { apiReportMutationController, reportMutationController } from './reportWriteControllers.js';
import { apiSearchController } from './searchIndexController.js';
import type { ApiSearchReadControllerInput } from './searchReadController.js';
import { reportMutationBrowserController } from './browserControllers.js';
import type { QueryWriteInput } from './writeActions.js';

export function bindReportAndQueryReadControllers(input: ApiReportReadControllerInput) {
  return [
    bindControllerFactory(apiReportReadController, input),
    bindControllerFactory(reportReadController, input),
    bindControllerFactory(apiNamedQueryReadController, input),
  ];
}

export function bindReportAndQueryMutationControllers(
  reads: ApiReportReadControllerInput,
  writes: QueryWriteInput,
  browser?: BrowserPageBinding
) {
  const input = combineHttpInputs(reads, writes);
  return [
    bindControllerFactory(apiNamedQueryMutationController, input),
    bindControllerFactory(apiReportMutationController, input),
    browser
      ? bindControllerFactory(reportMutationBrowserController, combineBrowserInput(input, browser))
      : bindControllerFactory(reportMutationController, input),
  ];
}

export function bindSearchIndexController(reads: ApiSearchReadControllerInput, operations: IntegrationOperationsInput) {
  return bindControllerFactory(apiSearchController, combineHttpInputs(reads, operations));
}
