import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { runNativePage } from '../../pages/http/pageController.js';
import { shellPage } from '../../pages/browser.js';
import {
  type RecordAuditReadControllerInput,
  RecordAuditReadController,
  recordAuditReadController,
} from './auditReadController.js';
import { type BrowserPageBinding } from '../../pages/http/browserBinding.js';

export interface RecordAuditBrowserControllerInput extends RecordAuditReadControllerInput {
  readonly browser: BrowserPageBinding;
}
export class RecordAuditBrowserController extends RecordAuditReadController {
  constructor(private readonly browserInput: RecordAuditBrowserControllerInput) {
    super(browserInput);
  }
  render(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
}
export const recordAuditReadBrowserController = defineController({
  name: recordAuditReadController.name,
  requires: [...(recordAuditReadController.requires ?? []), 'portal-pages'],
  actions: [...recordAuditReadController.actions, 'render'],
  create: (input: RecordAuditBrowserControllerInput) => new RecordAuditBrowserController(input),
});
