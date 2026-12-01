import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import * as q from './writeActions.js';
import {
  type ApiNamedQueryReadControllerInput,
  ApiNamedQueryReadController,
  apiNamedQueryReadController,
} from './namedQueryReadController.js';

export type ApiNamedQueryMutationControllerInput = q.QueryWriteInput & ApiNamedQueryReadControllerInput;
export class ApiNamedQueryMutationController extends ApiNamedQueryReadController {
  constructor(protected override readonly input: ApiNamedQueryMutationControllerInput) {
    super(input);
  }
  createQuery(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => q.createQuery(this.input, facts, contract),
      (facts, error) => q.queryWriteFailure(this.input, facts, error, true),
      true
    );
  }
  updateQuery(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => q.updateQuery(this.input, facts, contract),
      (facts, error) => q.queryWriteFailure(this.input, facts, error, true),
      true
    );
  }
  deleteQuery(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => q.deleteQuery(this.input, facts, contract),
      (facts, error) => q.queryWriteFailure(this.input, facts, error, true),
      true
    );
  }
}
export const apiNamedQueryMutationController = defineController({
  name: 'webservice/NamedQueryController',
  actions: [...apiNamedQueryReadController.actions, 'createQuery', 'updateQuery', 'deleteQuery'],
  create: (input: ApiNamedQueryMutationControllerInput) => new ApiNamedQueryMutationController(input),
});
