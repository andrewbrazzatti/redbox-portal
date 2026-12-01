import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import {
  type ConfigurationWriteInput,
  configurationWriteFailure,
} from '../../http/actions/configurationWriteRequest.js';
import { setEntry, deleteEntry, setBundle, updateBundleEnabled } from './writeActions.js';
import {
  type TranslationControllerInput,
  TranslationController,
  translationController,
  type BrowserTranslationControllerInput,
  BrowserTranslationController,
  browserTranslationController,
} from './readControllers.js';

export type ApiTranslationMutationControllerInput = Pick<
  ConfigurationWriteInput,
  'translations' | 'reloadTranslations'
> &
  TranslationControllerInput;
export class ApiTranslationMutationController extends TranslationController {
  constructor(protected override readonly input: ApiTranslationMutationControllerInput) {
    super(input);
  }
  setEntry(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => setEntry(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, false, false, 'setEntry', false),
      true
    );
  }
  deleteEntry(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => deleteEntry(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, false, false, 'deleteEntry', false),
      true
    );
  }
  setBundle(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => setBundle(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, false, false, 'setBundle', false),
      true
    );
  }
  updateBundleEnabled(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => updateBundleEnabled(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, false, false, 'updateBundleEnabled', false),
      true
    );
  }
}
export const apiTranslationMutationController = defineController({
  name: 'webservice/TranslationController',
  actions: [...translationController.actions, 'setEntry', 'deleteEntry', 'setBundle', 'updateBundleEnabled'],
  create: (input: ApiTranslationMutationControllerInput) => new ApiTranslationMutationController(input),
});

export type TranslationMutationControllerInput = Pick<ConfigurationWriteInput, 'translations' | 'reloadTranslations'> &
  BrowserTranslationControllerInput;
export class TranslationMutationController extends BrowserTranslationController {
  constructor(protected override readonly input: TranslationMutationControllerInput) {
    super(input);
  }
  setEntryApp(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => setEntry(this.input, facts, contract, true),
      (facts, error) => configurationWriteFailure(facts, error, false, true, 'setEntryApp', true),
      true
    );
  }
  setBundleApp(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => setBundle(this.input, facts, contract, true),
      (facts, error) => configurationWriteFailure(facts, error, false, true, 'setBundleApp', true),
      true
    );
  }
}
export const translationMutationController = defineController({
  name: 'TranslationController',
  actions: [...browserTranslationController.actions, 'setEntryApp', 'setBundleApp'],
  create: (input: TranslationMutationControllerInput) => new TranslationMutationController(input),
});
