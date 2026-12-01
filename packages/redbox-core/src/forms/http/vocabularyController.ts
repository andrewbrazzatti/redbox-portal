import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import * as l from './vocabularyActions.js';

export type FormVocabularyControllerInput = l.FormVocabularyInput;
export class FormVocabularyController {
  constructor(protected readonly input: FormVocabularyControllerInput) {}
  get(request: FastifyRequest, reply: FastifyReply) {
    return readAction(
      request,
      reply,
      facts => l.get(this.input, facts),
      (facts, error) => l.formVocabularyFailure(this.input, facts, error, 'get'),
      true
    );
  }
  entries(request: FastifyRequest, reply: FastifyReply) {
    return readAction(
      request,
      reply,
      facts => l.entries(this.input, facts),
      (facts, error) => l.formVocabularyFailure(this.input, facts, error, 'entries'),
      true
    );
  }
  children(request: FastifyRequest, reply: FastifyReply) {
    return readAction(
      request,
      reply,
      facts => l.children(this.input, facts),
      (facts, error) => l.formVocabularyFailure(this.input, facts, error, 'children'),
      true
    );
  }
  expandPath(request: FastifyRequest, reply: FastifyReply) {
    return readAction(
      request,
      reply,
      facts => l.expandPath(this.input, facts),
      (facts, error) => l.formVocabularyFailure(this.input, facts, error, 'expandPath'),
      true
    );
  }
  getRecords(request: FastifyRequest, reply: FastifyReply) {
    return readAction(
      request,
      reply,
      facts => l.getRecords(this.input, facts),
      (facts, error) => l.formVocabularyFailure(this.input, facts, error, 'getRecords'),
      true
    );
  }
  externalEntries(request: FastifyRequest, reply: FastifyReply) {
    return readAction(
      request,
      reply,
      facts => l.externalEntries(this.input, facts),
      (facts, error) => l.formVocabularyFailure(this.input, facts, error, 'externalEntries'),
      true
    );
  }
  serviceEntries(request: FastifyRequest, reply: FastifyReply) {
    return readAction(
      request,
      reply,
      facts => l.serviceEntries(this.input, facts),
      (facts, error) => l.formVocabularyFailure(this.input, facts, error, 'serviceEntries'),
      true
    );
  }
}
export const formVocabularyController = defineController({
  name: 'FormVocabularyController',
  actions: ['get', 'entries', 'children', 'expandPath', 'getRecords', 'externalEntries', 'serviceEntries'],
  create: (input: FormVocabularyControllerInput) => new FormVocabularyController(input),
});
