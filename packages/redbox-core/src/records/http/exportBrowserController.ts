import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { runNativePage } from '../../pages/http/pageController.js';
import { shellPage } from '../../pages/browser.js';
import { type ExportReadControllerInput, ExportReadController, exportReadController } from './exportControllers.js';
import { type BrowserPageBinding } from '../../pages/http/browserBinding.js';

export interface ExportBrowserControllerInput extends ExportReadControllerInput {
  readonly browser: BrowserPageBinding;
}
export class ExportBrowserController extends ExportReadController {
  constructor(private readonly browserInput: ExportBrowserControllerInput) {
    super(browserInput);
  }
  index(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
}
export const exportReadBrowserController = defineController({
  name: exportReadController.name,
  requires: [...(exportReadController.requires ?? []), 'portal-pages'],
  actions: [...exportReadController.actions, 'index'],
  create: (input: ExportBrowserControllerInput) => new ExportBrowserController(input),
});
