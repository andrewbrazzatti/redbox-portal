import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { runNativePage } from '../../pages/http/pageController.js';
import { shellPage } from '../../pages/browser.js';
import { type VocabularyControllerInput, VocabularyController, vocabularyController } from './controllers.js';
import { type BrowserPageBinding } from '../../pages/http/browserBinding.js';

export interface VocabularyBrowserControllerInput extends VocabularyControllerInput {
  readonly browser: BrowserPageBinding;
}
export class VocabularyBrowserController extends VocabularyController {
  constructor(private readonly browserInput: VocabularyBrowserControllerInput) {
    super(browserInput);
  }
  manager(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
}
export const vocabularyBrowserController = defineController({
  name: vocabularyController.name,
  requires: [...(vocabularyController.requires ?? []), 'portal-pages'],
  actions: [...vocabularyController.actions, 'manager'],
  create: (input: VocabularyBrowserControllerInput) => new VocabularyBrowserController(input),
});
