import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { runNativePage } from '../../pages/http/pageController.js';
import { shellPage } from '../../pages/browser.js';
import {
  type DashboardMutationControllerInput,
  DashboardMutationController,
  dashboardMutationController,
} from './mutationControllers.js';
import { type BrowserPageBinding } from '../../pages/http/browserBinding.js';

export interface DashboardBrowserControllerInput extends DashboardMutationControllerInput {
  readonly browser: BrowserPageBinding;
}
export class DashboardBrowserController extends DashboardMutationController {
  constructor(private readonly browserInput: DashboardBrowserControllerInput) {
    super(browserInput);
  }
  editor(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
}
export const dashboardMutationBrowserController = defineController({
  name: dashboardMutationController.name,
  requires: [...(dashboardMutationController.requires ?? []), 'portal-pages'],
  actions: [...dashboardMutationController.actions, 'editor'],
  create: (input: DashboardBrowserControllerInput) => new DashboardBrowserController(input),
});
