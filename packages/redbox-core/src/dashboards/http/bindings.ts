import { combineHttpInputs } from '../../http/bindingInputs.js';
import { bindControllerFactory } from '../../http/controllers.js';
import { combineBrowserInput, type BrowserPageBinding } from '../../pages/http/browserBinding.js';
import type { ConfigurationWriteInput } from '../../http/actions/configurationWriteRequest.js';
import {
  dashboardConfigController,
  browserDashboardConfigController,
  type DashboardConfigControllerInput,
} from './readControllers.js';
import { apiDashboardMutationController, dashboardMutationController } from './mutationControllers.js';
import { dashboardMutationBrowserController } from './browserController.js';

export function bindDashboardReadControllers(reads: DashboardConfigControllerInput) {
  const input: DashboardConfigControllerInput = {
    get dashboardConfig() {
      return reads.dashboardConfig;
    },
  };
  return [
    bindControllerFactory(dashboardConfigController, input),
    bindControllerFactory(browserDashboardConfigController, input),
  ];
}

export function bindDashboardMutationControllers(
  reads: DashboardConfigControllerInput,
  writes: Pick<ConfigurationWriteInput, 'dashboardConfig'>,
  browser?: BrowserPageBinding
) {
  const input = combineHttpInputs(reads, writes);
  return [
    bindControllerFactory(apiDashboardMutationController, input),
    browser
      ? bindControllerFactory(dashboardMutationBrowserController, combineBrowserInput(input, browser))
      : bindControllerFactory(dashboardMutationController, input),
  ];
}
