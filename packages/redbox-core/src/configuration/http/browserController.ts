import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { runNativePage } from '../../pages/http/pageController.js';
import { appConfigPage } from '../../pages/browser.js';
import {
  type AppConfigMutationControllerInput,
  AppConfigMutationController,
  appConfigMutationController,
} from './mutationControllers.js';
import { type BrowserPageBinding } from '../../pages/http/browserBinding.js';

export interface AppConfigBrowserControllerInput extends AppConfigMutationControllerInput {
  readonly browser: BrowserPageBinding;
}
export class AppConfigBrowserController extends AppConfigMutationController {
  constructor(private readonly browserInput: AppConfigBrowserControllerInput) {
    super(browserInput);
  }
  editAppConfig(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, appConfigPage, 'shell');
  }
}
export const appConfigMutationBrowserController = defineController({
  name: appConfigMutationController.name,
  requires: [...(appConfigMutationController.requires ?? []), 'portal-pages'],
  actions: [...appConfigMutationController.actions, 'editAppConfig'],
  create: (input: AppConfigBrowserControllerInput) => new AppConfigBrowserController(input),
});
