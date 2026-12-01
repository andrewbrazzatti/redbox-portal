import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { type QueryReadInput, queryReadFailure } from './readRequest.js';
import { search } from './searchReadActions.js';

export type ApiSearchReadControllerInput = Pick<QueryReadInput, 'search' | 'recordTypes' | 'returnFields'>;
export class ApiSearchReadController {
  constructor(protected readonly input: ApiSearchReadControllerInput) {}
  async search(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => search(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
}
export const apiSearchReadController = defineController({
  name: 'webservice/SearchController',
  actions: ['search'],
  create: (input: ApiSearchReadControllerInput) => new ApiSearchReadController(input),
});
