import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { runNativePage } from '../../pages/http/pageController.js';
import { shellPage, reportsPage } from '../../pages/browser.js';
import {
  type ReportMutationControllerInput,
  ReportMutationController,
  reportMutationController,
} from './reportWriteControllers.js';
import { type BrowserPageBinding } from '../../pages/http/browserBinding.js';

export interface ReportBrowserControllerInput extends ReportMutationControllerInput {
  readonly browser: BrowserPageBinding;
}
export class ReportBrowserController extends ReportMutationController {
  constructor(private readonly browserInput: ReportBrowserControllerInput) {
    super(browserInput);
  }
  render(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
}
export const reportMutationBrowserController = defineController({
  name: reportMutationController.name,
  requires: [...(reportMutationController.requires ?? []), 'portal-pages'],
  actions: [...reportMutationController.actions, 'render'],
  create: (input: ReportBrowserControllerInput) => new ReportBrowserController(input),
});

export interface NamedQueryPageControllerInput {
  readonly browser: BrowserPageBinding;
}
export class NamedQueryPageController {
  constructor(private readonly input: NamedQueryPageControllerInput) {}
  editor(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.input.browser.pages, shellPage);
  }
}
export const namedQueryPageController = defineController({
  name: 'NamedQueryController',
  requires: ['portal-pages'],
  actions: ['editor'],
  create: (input: NamedQueryPageControllerInput) => new NamedQueryPageController(input),
});

export interface ReportsPageControllerInput {
  readonly browser: BrowserPageBinding;
}
export class ReportsPageController {
  constructor(private readonly input: ReportsPageControllerInput) {}
  render(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.input.browser.pages, reportsPage);
  }
}
export const reportsPageController = defineController({
  name: 'ReportsController',
  requires: ['portal-pages'],
  actions: ['render'],
  create: (input: ReportsPageControllerInput) => new ReportsPageController(input),
});
