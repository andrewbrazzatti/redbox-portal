import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import * as v from './administrationActions.js';
import * as rva from './integrationActions.js';

export type ApiVocabularyControllerInput = v.VocabularyAdministrationInput & rva.VocabularyIntegrationInput;
export class ApiVocabularyController {
  constructor(protected readonly input: ApiVocabularyControllerInput) {}
  import(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => rva.importVocabulary(this.input, facts, contract),
      facts => rva.vocabularyIntegrationFailure(this.input, facts),
      true
    );
  }
  sync(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => rva.sync(this.input, facts, contract),
      facts => rva.vocabularyIntegrationFailure(this.input, facts),
      true
    );
  }
  list(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => v.list(this.input, facts, contract),
      (facts, error) => v.vocabularyAdministrationFailure(this.input, facts, error),
      true
    );
  }
  get(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => v.get(this.input, facts, contract),
      (facts, error) => v.vocabularyAdministrationFailure(this.input, facts, error),
      true
    );
  }
  create(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => v.create(this.input, facts, contract),
      (facts, error) => v.vocabularyAdministrationFailure(this.input, facts, error),
      true
    );
  }
  update(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => v.update(this.input, facts, contract),
      (facts, error) => v.vocabularyAdministrationFailure(this.input, facts, error),
      true
    );
  }
  reorder(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => v.reorder(this.input, facts, contract),
      (facts, error) => v.vocabularyAdministrationFailure(this.input, facts, error),
      true
    );
  }
  delete(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => v.deleteVocabulary(this.input, facts, contract),
      (facts, error) => v.vocabularyAdministrationFailure(this.input, facts, error),
      true
    );
  }
}
export const apiVocabularyController = defineController({
  name: 'webservice/VocabularyController',
  actions: ['import', 'sync', 'list', 'get', 'create', 'update', 'reorder', 'delete'],
  create: (input: ApiVocabularyControllerInput) => new ApiVocabularyController(input),
});
export type VocabularyControllerInput = v.VocabularyAdministrationInput & rva.VocabularyIntegrationInput;
export class VocabularyController {
  constructor(protected readonly input: VocabularyControllerInput) {}
  import(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => rva.importVocabulary(this.input, facts, contract, true),
      facts => rva.vocabularyIntegrationFailure(this.input, facts),
      true
    );
  }
  sync(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => rva.sync(this.input, facts, contract, true),
      facts => rva.vocabularyIntegrationFailure(this.input, facts),
      true
    );
  }
  list(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => v.list(this.input, facts, contract),
      (facts, error) => v.vocabularyAdministrationFailure(this.input, facts, error, true),
      true
    );
  }
  get(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => v.get(this.input, facts, contract),
      (facts, error) => v.vocabularyAdministrationFailure(this.input, facts, error, true),
      true
    );
  }
  create(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => v.create(this.input, facts, contract),
      (facts, error) => v.vocabularyAdministrationFailure(this.input, facts, error, true),
      true
    );
  }
  update(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => v.update(this.input, facts, contract),
      (facts, error) => v.vocabularyAdministrationFailure(this.input, facts, error, true),
      true
    );
  }
  delete(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => v.deleteVocabulary(this.input, facts, contract),
      (facts, error) => v.vocabularyAdministrationFailure(this.input, facts, error, true),
      true
    );
  }
}
export const vocabularyController = defineController({
  name: 'VocabularyController',
  actions: ['import', 'sync', 'list', 'get', 'create', 'update', 'delete'],
  create: (input: VocabularyControllerInput) => new VocabularyController(input),
});
