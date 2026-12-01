import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../../http/controllers.js';
import { readAction } from '../../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../../http/fastify/validation.js';
import * as f from './actions.js';

export type ApiFigshareCrosswalkControllerInput = f.FigshareAdministrationInput;
export class ApiFigshareCrosswalkController {
  constructor(protected readonly input: ApiFigshareCrosswalkControllerInput) {}
  list(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.list(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  create(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.create(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  usage(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.usage(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  listLocalEntries(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.listLocalEntries(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  listMappings(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.listMappings(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  saveMappings(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.saveMappings(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  approve(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.approve(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  get(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.get(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  delete(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.deleteCrosswalk(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
}
export const apiFigshareCrosswalkController = defineController({
  name: 'webservice/FigshareCrosswalkController',
  actions: ['list', 'create', 'usage', 'listLocalEntries', 'listMappings', 'saveMappings', 'approve', 'get', 'delete'],
  create: (input: ApiFigshareCrosswalkControllerInput) => new ApiFigshareCrosswalkController(input),
});
export type ApiFigshareVocabularyControllerInput = f.FigshareAdministrationInput;
export class ApiFigshareVocabularyController {
  constructor(protected readonly input: ApiFigshareVocabularyControllerInput) {}
  listCatalogues(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.listCatalogues(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  listSources(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.listSources(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  getSource(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.getSource(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  listSourceCategories(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.listSourceCategories(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  createSourcePreview(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.createSourcePreview(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  cloneSource(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.cloneSource(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  listSyncRuns(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.listSyncRuns(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  createPreview(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.createPreview(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  getPreview(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.getPreview(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
  applyPreview(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => f.applyPreview(this.input, facts, contract),
      (facts, error) => f.figshareAdministrationFailure(this.input, facts, error),
      true
    );
  }
}
export const apiFigshareVocabularyController = defineController({
  name: 'webservice/FigshareVocabularyController',
  actions: [
    'listCatalogues',
    'listSources',
    'getSource',
    'listSourceCategories',
    'createSourcePreview',
    'cloneSource',
    'listSyncRuns',
    'createPreview',
    'getPreview',
    'applyPreview',
  ],
  create: (input: ApiFigshareVocabularyControllerInput) => new ApiFigshareVocabularyController(input),
});
