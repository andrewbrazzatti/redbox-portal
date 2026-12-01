import { sendPageError } from '../../pages/http/responses.js';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { runNativePage } from '../../pages/http/pageController.js';
import { shellPage, editPage, dashboardPage, dashboardViewPage } from '../../pages/browser.js';
import {
  type RecordMutationControllerInput,
  RecordMutationController,
  recordMutationController,
} from './mutationControllers.js';
import { type BrowserPageBinding } from '../../pages/http/browserBinding.js';

export interface RecordBrowserControllerInput extends RecordMutationControllerInput {
  readonly browser: BrowserPageBinding;
}
export class RecordBrowserController extends RecordMutationController {
  constructor(private readonly browserInput: RecordBrowserControllerInput) {
    super(browserInput);
  }
  protected override attachmentNotFound(request: FastifyRequest, reply: FastifyReply) {
    const pages = this.browserInput.browser.pages;
    return () => sendPageError(request, reply, pages.rendering, () => pages.csrfToken(request), 404);
  }
  renderDeletedRecords(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
  edit(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, editPage, 'edit');
  }
  view(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
  redirectLegacyConsolidatedDashboard(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'legacy');
  }
  renderDashboardView(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, dashboardViewPage, 'dashboard');
  }
  render(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, dashboardPage, 'dashboard');
  }
}
export const recordMutationBrowserController = defineController({
  name: recordMutationController.name,
  requires: [...(recordMutationController.requires ?? []), 'portal-pages'],
  actions: [
    ...recordMutationController.actions,
    'renderDeletedRecords',
    'edit',
    'view',
    'redirectLegacyConsolidatedDashboard',
    'renderDashboardView',
    'render',
  ],
  create: (input: RecordBrowserControllerInput) => new RecordBrowserController(input),
});
