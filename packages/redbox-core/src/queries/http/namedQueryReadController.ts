import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { type QueryReadInput, queryReadFailure } from './readRequest.js';
import { listQueries, getCollections, getQuery } from './namedQueryReadActions.js';

export type ApiNamedQueryReadControllerInput = Pick<QueryReadInput, 'queries'>;
export class ApiNamedQueryReadController {
  constructor(protected readonly input: ApiNamedQueryReadControllerInput) {}
  async listQueries(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => listQueries(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async getCollections(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getCollections(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async getQuery(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getQuery(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
}
export const apiNamedQueryReadController = defineController({
  name: 'webservice/NamedQueryController',
  actions: ['listQueries', 'getCollections', 'getQuery'],
  create: (input: ApiNamedQueryReadControllerInput) => new ApiNamedQueryReadController(input),
});
