import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import {
  ApiSearchReadController,
  apiSearchReadController,
  type ApiSearchReadControllerInput,
} from './searchReadController.js';
import { type IntegrationOperationsInput, integrationOperationFailure } from '../../http/actions/integrationRequest.js';
import { index, indexAll, removeAll } from './searchIndexActions.js';

export type ApiSearchControllerInput = IntegrationOperationsInput & ApiSearchReadControllerInput;
export class ApiSearchController extends ApiSearchReadController {
  constructor(protected readonly integrationInput: ApiSearchControllerInput) {
    super(integrationInput);
  }
  index(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => index(this.integrationInput, facts, contract),
      facts => integrationOperationFailure(this.integrationInput, facts),
      true
    );
  }
  indexAll(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => indexAll(this.integrationInput, facts, contract),
      facts => integrationOperationFailure(this.integrationInput, facts),
      true
    );
  }
  removeAll(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => removeAll(this.integrationInput, facts, contract),
      facts => integrationOperationFailure(this.integrationInput, facts),
      true
    );
  }
}
export const apiSearchController = defineController({
  name: 'webservice/SearchController',
  actions: [...apiSearchReadController.actions, 'index', 'indexAll', 'removeAll'],
  create: (input: ApiSearchControllerInput) => new ApiSearchController(input),
});
